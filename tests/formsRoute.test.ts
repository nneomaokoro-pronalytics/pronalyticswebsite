import type { Payload } from 'payload'
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'

import { POST } from '@/app/(site)/forms/[form]/route'
import { formSettingsFromEnv, handleFormPost, type FormSettings } from '@/cms/forms/handle'
import { verifyTurnstile } from '@/cms/forms/turnstile'
import { getTestPayload, resetDb } from './helpers'

// getPayload passes through to Payload unless a test sets `failGetPayload`, to exercise the route's own 500.
const state = vi.hoisted(() => ({ failGetPayload: false }))
vi.mock('payload', async (importOriginal) => {
  const actual = await importOriginal<typeof import('payload')>()
  return {
    ...actual,
    getPayload: (...args: Parameters<typeof actual.getPayload>) =>
      state.failGetPayload ? Promise.reject(new Error('database unreachable')) : actual.getPayload(...args),
  }
})

const SITE = 'https://pronalytics.ng'
const prod: FormSettings = { production: true, allowedOrigin: SITE, turnstileSecret: 's' }
const dev: FormSettings = { production: false, allowedOrigin: null, turnstileSecret: null }
const pass = async () => true
const fail = async () => false

const contact = {
  first_name: 'Ada',
  last_name: 'Obi',
  email: 'ada@example.com',
  inquiry_type: 'Training',
  message: 'Hello',
  source_path: '/contact',
  utm_campaign: 'launch',
  'cf-turnstile-response': 'tok',
}

type PostOptions = { origin?: string | null; headers?: Record<string, string>; body?: BodyInit }

// A POST to /forms/<form> with a FormData body. The Origin defaults to the site's; pass null to leave it out.
function post(form: string, fields: Record<string, string>, { origin = SITE, headers = {}, body }: PostOptions = {}) {
  const fd = new FormData()
  for (const [key, value] of Object.entries(fields)) fd.append(key, value)
  return new Request(`http://localhost/forms/${form}`, {
    method: 'POST',
    headers: { ...(origin !== null && { origin }), ...headers },
    body: body ?? fd,
  })
}

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
})

beforeEach(async () => {
  await resetDb(payload)
})

afterEach(() => {
  vi.restoreAllMocks()
  state.failGetPayload = false
})

const count = async (collection: 'submissions' | 'subscribers') => (await payload.count({ collection })).totalDocs

async function expectJson(res: Response, status: number, body?: unknown) {
  expect(res.status).toBe(status)
  expect(res.headers.get('cache-control')).toBe('no-store')
  const json = await res.json()
  if (body !== undefined) expect(json).toEqual(body)
  return json
}

describe('handleFormPost', () => {
  test('an unknown form is 404', async () => {
    const res = await handleFormPost(post('careers', contact), 'careers', { payload, settings: prod, verify: pass })
    await expectJson(res, 404, { ok: false })
  })

  test('a JSON body is 415', async () => {
    const req = post('contact', {}, { headers: { 'content-type': 'application/json' }, body: JSON.stringify(contact) })
    const res = await handleFormPost(req, 'contact', { payload, settings: prod, verify: pass })
    await expectJson(res, 415, { ok: false })
  })

  test('a body over 16 KB is 413, with or without Content-Length', async () => {
    const big = { ...contact, message: 'x'.repeat(17_000) }
    const template = post('contact', big)
    const bytes = new Uint8Array(await template.clone().arrayBuffer())
    const contentType = template.headers.get('content-type')!

    const withLength = post('contact', {}, {
      headers: { 'content-type': contentType, 'content-length': String(bytes.byteLength) },
      body: bytes,
    })
    await expectJson(await handleFormPost(withLength, 'contact', { payload, settings: prod, verify: pass }), 413, {
      ok: false,
    })

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < bytes.byteLength; i += 1024) controller.enqueue(bytes.slice(i, i + 1024))
        controller.close()
      },
    })
    const streamed = new Request('http://localhost/forms/contact', {
      method: 'POST',
      headers: { origin: SITE, 'content-type': contentType },
      body: stream,
      duplex: 'half',
    } as RequestInit)
    expect(streamed.headers.get('content-length')).toBeNull()
    await expectJson(await handleFormPost(streamed, 'contact', { payload, settings: prod, verify: pass }), 413, {
      ok: false,
    })
    expect(await count('submissions')).toBe(0)
  })

  test('a foreign Origin in production is 403', async () => {
    const res = await handleFormPost(post('contact', contact, { origin: 'https://evil.example' }), 'contact', {
      payload,
      settings: prod,
      verify: pass,
    })
    await expectJson(res, 403, { ok: false })
    expect(await count('submissions')).toBe(0)
  })

  test('a refused Origin is logged with the received and expected origins only', async () => {
    const warn = vi.spyOn(payload.logger, 'warn').mockImplementation(() => {})
    const req = post('contact', contact, {
      origin: 'https://evil.example',
      headers: { 'CF-Connecting-IP': '203.0.113.7' },
    })
    await expectJson(await handleFormPost(req, 'contact', { payload, settings: prod, verify: pass }), 403)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toEqual({ form: 'contact', origin: 'https://evil.example', expected: SITE })
    const logged = JSON.stringify(warn.mock.calls)
    expect(logged).not.toContain('203.0.113.7')
    expect(logged).not.toContain('ada@example.com')
  })

  test('a missing Origin in production is 403', async () => {
    const res = await handleFormPost(post('contact', contact, { origin: null }), 'contact', {
      payload,
      settings: prod,
      verify: pass,
    })
    await expectJson(res, 403, { ok: false })
  })

  test('production without a configured origin is 403, even with no Origin header', async () => {
    const res = await handleFormPost(post('contact', contact, { origin: null }), 'contact', {
      payload,
      settings: { ...prod, allowedOrigin: null },
      verify: pass,
    })
    await expectJson(res, 403, { ok: false })
  })

  test('any Origin passes outside production', async () => {
    const verify = vi.fn(pass)
    const res = await handleFormPost(post('contact', contact, { origin: 'https://evil.example' }), 'contact', {
      payload,
      settings: dev,
      verify,
    })
    await expectJson(res, 200, { ok: true })
    expect(verify).not.toHaveBeenCalled()
    expect(await count('submissions')).toBe(1)
  })

  test('a filled honeypot answers 200 and saves nothing', async () => {
    const verify = vi.fn(pass)
    const res = await handleFormPost(post('contact', { ...contact, website: 'x' }), 'contact', {
      payload,
      settings: prod,
      verify,
    })
    await expectJson(res, 200, { ok: true })
    expect(verify).not.toHaveBeenCalled()
    expect(await count('submissions')).toBe(0)
  })

  test('a honeypot hit is logged at info with the form name only', async () => {
    const info = vi.spyOn(payload.logger, 'info').mockImplementation(() => {})
    const req = post('contact', { ...contact, website: 'https://spam.example' })
    await expectJson(await handleFormPost(req, 'contact', { payload, settings: prod, verify: pass }), 200, { ok: true })
    expect(info).toHaveBeenCalledTimes(1)
    expect(info.mock.calls[0][0]).toEqual({ form: 'contact' })
    const logged = JSON.stringify(info.mock.calls)
    expect(logged).not.toContain('spam.example')
    expect(logged).not.toContain('ada@example.com')
  })

  test('a failed Turnstile check is 403 and saves nothing', async () => {
    const res = await handleFormPost(post('contact', contact), 'contact', { payload, settings: prod, verify: fail })
    await expectJson(res, 403, { ok: false, error: 'verification' })
    expect(await count('submissions')).toBe(0)
  })

  test('production without a Turnstile secret is 503 and saves nothing', async () => {
    const verify = vi.fn(pass)
    const res = await handleFormPost(post('contact', contact), 'contact', {
      payload,
      settings: { ...prod, turnstileSecret: null },
      verify,
    })
    await expectJson(res, 503, { ok: false })
    expect(verify).not.toHaveBeenCalled()
    expect(await count('submissions')).toBe(0)
  })

  test('production without a Turnstile secret logs a configuration error', async () => {
    const error = vi.spyOn(payload.logger, 'error').mockImplementation(() => {})
    const res = await handleFormPost(post('contact', contact), 'contact', {
      payload,
      settings: { ...prod, turnstileSecret: null },
      verify: pass,
    })
    await expectJson(res, 503, { ok: false })
    expect(error).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(error.mock.calls)).toContain('TURNSTILE_SECRET_KEY')
  })

  test('a Turnstile configuration error code is logged at warn, without the token, secret or IP', async () => {
    const warn = vi.spyOn(payload.logger, 'warn').mockImplementation(() => {})
    const fetchImpl = async () => Response.json({ success: false, 'error-codes': ['invalid-input-secret'] })
    const verify: typeof verifyTurnstile = (args) => verifyTurnstile({ ...args, fetchImpl: fetchImpl as typeof fetch })
    const fields = { ...contact, 'cf-turnstile-response': 'token-abc123' }
    const req = post('contact', fields, { headers: { 'CF-Connecting-IP': '203.0.113.7' } })
    const settings = { ...prod, turnstileSecret: 'secret-xyz789' }
    await expectJson(await handleFormPost(req, 'contact', { payload, settings, verify }), 403, {
      ok: false,
      error: 'verification',
    })
    expect(warn).toHaveBeenCalledTimes(1)
    const logged = JSON.stringify(warn.mock.calls)
    expect(logged).toContain('invalid-input-secret')
    for (const secret of ['token-abc123', 'secret-xyz789', '203.0.113.7', 'ada@example.com']) {
      expect(logged).not.toContain(secret)
    }
  })

  test("the token and the visitor's IP reach the verifier", async () => {
    const verify = vi.fn(pass)
    const req = post('contact', contact, { headers: { 'CF-Connecting-IP': '203.0.113.7' } })
    await expectJson(await handleFormPost(req, 'contact', { payload, settings: prod, verify }), 200, { ok: true })
    expect(verify).toHaveBeenCalledTimes(1)
    expect(verify).toHaveBeenCalledWith(expect.objectContaining({ token: 'tok', remoteIP: '203.0.113.7', secret: 's' }))
  })

  test('invalid fields are 400 with errors by input name', async () => {
    const res = await handleFormPost(post('contact', { ...contact, email: 'not-an-email' }), 'contact', {
      payload,
      settings: prod,
      verify: pass,
    })
    const json = await expectJson(res, 400)
    expect(json.ok).toBe(false)
    expect(json.errors.email).toEqual(expect.any(String))
    expect(await count('submissions')).toBe(0)
  })

  test('a file part is 400', async () => {
    const fd = new FormData()
    for (const [key, value] of Object.entries(contact)) if (key !== 'email') fd.append(key, value)
    fd.append('email', new Blob(['ada@example.com'], { type: 'text/plain' }), 'email.txt')
    const res = await handleFormPost(post('contact', {}, { body: fd }), 'contact', {
      payload,
      settings: prod,
      verify: pass,
    })
    const json = await expectJson(res, 400)
    expect(json.errors.email).toEqual(expect.any(String))
    expect(await count('submissions')).toBe(0)
  })

  test('a valid contact submission is saved', async () => {
    const res = await handleFormPost(post('contact', contact), 'contact', { payload, settings: prod, verify: pass })
    await expectJson(res, 200, { ok: true })
    const { docs } = await payload.find({ collection: 'submissions', overrideAccess: true })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      form: 'contact',
      name: 'Ada Obi',
      email: 'ada@example.com',
      inquiryType: 'Training',
      message: 'Hello',
      status: 'new',
      sourcePath: '/contact',
      utm: { campaign: 'launch' },
    })
  })

  test('a valid e-invoicing submission is saved', async () => {
    const fields = { name: 'Ada Obi', email: 'ada@example.com', turnover: 'Not sure', 'cf-turnstile-response': 'tok' }
    const res = await handleFormPost(post('e-invoicing', fields), 'e-invoicing', {
      payload,
      settings: prod,
      verify: pass,
    })
    await expectJson(res, 200, { ok: true })
    const { docs } = await payload.find({ collection: 'submissions', overrideAccess: true })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({ form: 'e-invoicing', name: 'Ada Obi', turnover: 'Not sure', status: 'new' })
  })

  test('a newsletter signup twice keeps one row', async () => {
    const deps = { payload, settings: prod, verify: pass }
    const first = post('newsletter', { email: 'foo@example.com', 'cf-turnstile-response': 'tok' })
    await expectJson(await handleFormPost(first, 'newsletter', deps), 200, { ok: true })
    const again = post('newsletter', { email: ' Foo@Example.com ', 'cf-turnstile-response': 'tok' })
    await expectJson(await handleFormPost(again, 'newsletter', deps), 200, { ok: true })
    expect(await count('subscribers')).toBe(1)
    const { docs } = await payload.find({ collection: 'subscribers', overrideAccess: true })
    expect(docs[0].email).toBe('foo@example.com')
  })

  test('a database error is 500 and logged', async () => {
    const log = vi.spyOn(payload.logger, 'error').mockImplementation(() => {})
    const create = vi.spyOn(payload, 'create').mockRejectedValueOnce(new Error('connection lost'))
    const res = await handleFormPost(post('contact', contact), 'contact', { payload, settings: prod, verify: pass })
    await expectJson(res, 500, { ok: false })
    expect(log).toHaveBeenCalled()
    expect(create).toHaveBeenCalled()
  })

  test('an email Payload would reject is 400 and saves nothing', async () => {
    const res = await handleFormPost(post('contact', { ...contact, email: 'a..b@x.com' }), 'contact', {
      payload,
      settings: prod,
      verify: pass,
    })
    const json = await expectJson(res, 400)
    expect(json.errors.email).toEqual(expect.any(String))
    expect(await count('submissions')).toBe(0)
  })

  test('a file part under any name is 400, before the honeypot and Turnstile', async () => {
    for (const key of ['attachment', 'website', 'cf-turnstile-response']) {
      const verify = vi.fn(pass)
      const fd = new FormData()
      for (const [k, value] of Object.entries(contact)) if (k !== key) fd.append(k, value)
      fd.append(key, new Blob(['x'], { type: 'text/plain' }), 'x.txt')
      const res = await handleFormPost(post('contact', {}, { body: fd }), 'contact', { payload, settings: prod, verify })
      const json = await expectJson(res, 400)
      expect(json.ok, key).toBe(false)
      expect(json.errors[key], key).toEqual(expect.any(String))
      expect(verify, key).not.toHaveBeenCalled()
    }
    expect(await count('submissions')).toBe(0)
  })

  test('a urlencoded body with a charset is saved', async () => {
    const req = post('contact', {}, {
      headers: { 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: new URLSearchParams(contact).toString(),
    })
    await expectJson(await handleFormPost(req, 'contact', { payload, settings: prod, verify: pass }), 200, { ok: true })
    const { docs } = await payload.find({ collection: 'submissions', overrideAccess: true })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({ form: 'contact', name: 'Ada Obi', utm: { campaign: 'launch' } })
  })
})

describe('POST /forms/[form]', () => {
  test('a failure to start Payload answers JSON 500 with no-store', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    state.failGetPayload = true
    const res = await POST(post('contact', contact), { params: Promise.resolve({ form: 'contact' }) })
    await expectJson(res, 500, { ok: false })
    expect(log).toHaveBeenCalled()
  })
})

describe('formSettingsFromEnv', () => {
  test('reads production, the origin of the public URL and the Turnstile secret', () => {
    expect(
      formSettingsFromEnv({
        NODE_ENV: 'production',
        NEXT_PUBLIC_SERVER_URL: 'https://pronalytics.ng/',
        TURNSTILE_SECRET_KEY: 'k',
      }),
    ).toEqual({ production: true, allowedOrigin: SITE, turnstileSecret: 'k' })
    expect(formSettingsFromEnv({ NODE_ENV: 'development' })).toEqual(dev)
    expect(formSettingsFromEnv({ NEXT_PUBLIC_SERVER_URL: 'not a url', TURNSTILE_SECRET_KEY: '' })).toEqual(dev)
  })
})

describe('verifyTurnstile', () => {
  const args = { token: 'tok', secret: 's', remoteIP: '203.0.113.7' }
  const answer = (body: unknown, status = 200) => async () => Response.json(body, { status })

  test('verifyTurnstile is false when fetch throws, answers non-2xx, or times out', async () => {
    const throws = async () => {
      throw new Error('network down')
    }
    expect(await verifyTurnstile({ ...args, fetchImpl: throws as typeof fetch })).toBe(false)
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({ success: true }, 500) as typeof fetch })).toBe(false)
    const never = () => new Promise<Response>(() => {})
    expect(await verifyTurnstile({ ...args, fetchImpl: never as typeof fetch, timeoutMs: 50 })).toBe(false)
  })

  test('verifyTurnstile is true only for success: true', async () => {
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({ success: true }) as typeof fetch })).toBe(true)
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({ success: false }) as typeof fetch })).toBe(false)
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({ success: 'true' }) as typeof fetch })).toBe(false)
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({}) as typeof fetch })).toBe(false)
  })

  test('logs configuration error codes at warn and other codes at info', async () => {
    const logger = { warn: vi.fn(), info: vi.fn() }
    for (const code of ['missing-input-secret', 'invalid-input-secret']) {
      const fetchImpl = answer({ success: false, 'error-codes': [code] }) as typeof fetch
      expect(await verifyTurnstile({ ...args, fetchImpl, logger })).toBe(false)
    }
    expect(logger.warn).toHaveBeenCalledTimes(2)
    expect(logger.info).not.toHaveBeenCalled()

    logger.warn.mockClear()
    const fetchImpl = answer({ success: false, 'error-codes': ['timeout-or-duplicate'] }) as typeof fetch
    expect(await verifyTurnstile({ ...args, fetchImpl, logger })).toBe(false)
    expect(logger.warn).not.toHaveBeenCalled()
    expect(logger.info).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(logger.info.mock.calls)).toContain('timeout-or-duplicate')

    logger.info.mockClear()
    expect(await verifyTurnstile({ ...args, fetchImpl: answer({ success: true }) as typeof fetch, logger })).toBe(true)
    expect(logger.warn).not.toHaveBeenCalled()
    expect(logger.info).not.toHaveBeenCalled()
  })

  test('posts the secret, the token and the IP as form data to siteverify', async () => {
    const fetchImpl = vi.fn(answer({ success: true }))
    await verifyTurnstile({ ...args, fetchImpl: fetchImpl as unknown as typeof fetch })
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    expect(init.method).toBe('POST')
    const body = init.body as FormData
    expect(body.get('secret')).toBe('s')
    expect(body.get('response')).toBe('tok')
    expect(body.get('remoteip')).toBe('203.0.113.7')
  })
})
