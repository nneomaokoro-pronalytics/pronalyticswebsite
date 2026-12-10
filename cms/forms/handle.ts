import { ValidationError, type Payload } from 'payload'

import { isFormName } from './options'
import { verifyTurnstile } from './turnstile'
import { fieldsFromFormData, validateForm } from './validate'

export type FormSettings = { production: boolean; allowedOrigin: string | null; turnstileSecret: string | null }

type Deps = { payload: Payload; settings: FormSettings; verify?: typeof verifyTurnstile }

const MAX_BODY = 16 * 1024
const BODY_TYPES = ['multipart/form-data', 'application/x-www-form-urlencoded']

export function formSettingsFromEnv(env: Record<string, string | undefined> = process.env): FormSettings {
  let allowedOrigin: string | null = null
  try {
    if (env.NEXT_PUBLIC_SERVER_URL) allowedOrigin = new URL(env.NEXT_PUBLIC_SERVER_URL).origin
  } catch {
    allowedOrigin = null
  }
  return {
    production: env.NODE_ENV === 'production',
    allowedOrigin,
    turnstileSecret: env.TURNSTILE_SECRET_KEY || null,
  }
}

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

// The body, or null once more than `limit` bytes have arrived (the rest is never read).
async function readBody(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!request.body) return new Uint8Array(0)
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel().catch(() => {})
      return null
    }
    chunks.push(value)
  }
  const out = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

// The public form endpoint. Checks run in order and stop at the first failure; see the form submissions design.
export async function handleFormPost(request: Request, form: string, deps: Deps): Promise<Response> {
  const { payload, settings, verify = verifyTurnstile } = deps

  if (!isFormName(form)) return reply(404, { ok: false })

  const contentType = request.headers.get('content-type') ?? ''
  if (!BODY_TYPES.some((type) => contentType.toLowerCase().startsWith(type))) return reply(415, { ok: false })

  // A declared length over the limit is refused unread; an undeclared or understated one is cut off while reading.
  if (Number(request.headers.get('content-length')) > MAX_BODY) return reply(413, { ok: false })
  let fd: FormData
  try {
    const body = await readBody(request, MAX_BODY)
    if (!body) return reply(413, { ok: false })
    fd = await new Response(body, { headers: { 'Content-Type': contentType } }).formData()
  } catch {
    return reply(400, { ok: false })
  }

  // A missing allowed origin must not match a missing Origin header (null === null).
  if (settings.production) {
    const origin = request.headers.get('origin')
    if (!settings.allowedOrigin || origin !== settings.allowedOrigin) {
      payload.logger.warn(
        { form, origin, expected: settings.allowedOrigin },
        'Form post refused: Origin does not match',
      )
      return reply(403, { ok: false })
    }
  }

  // The forms send text only. A file under any name is refused here, before the honeypot and Turnstile read fields.
  for (const [key, value] of fd.entries()) {
    if (typeof value !== 'string') return reply(400, { ok: false, errors: { [key]: 'Enter text only.' } })
  }

  const fields = fieldsFromFormData(fd)

  // Honeypot: a bot filled the hidden field. Answer as a success so it learns nothing. Logged (form name only) so a
  // password manager filling the field for real visitors would show up.
  const website = fields.website
  if (website !== undefined && website !== '') {
    payload.logger.info({ form }, 'Form post dropped: honeypot field filled')
    return reply(200, { ok: true })
  }

  if (settings.turnstileSecret) {
    const token = fields['cf-turnstile-response']
    const ok = await verify({
      token: typeof token === 'string' ? token : '',
      secret: settings.turnstileSecret,
      remoteIP: request.headers.get('cf-connecting-ip') ?? undefined,
      logger: payload.logger,
    })
    if (!ok) return reply(403, { ok: false, error: 'verification' })
  } else if (settings.production) {
    payload.logger.error({ form }, 'Form post refused: TURNSTILE_SECRET_KEY is not set in production')
    return reply(503, { ok: false })
  }

  const result = validateForm(form, fields)
  if (!result.ok) return reply(400, { ok: false, errors: result.errors })

  try {
    if (result.kind === 'subscriber') {
      await payload.create({ collection: 'subscribers', data: result.data, overrideAccess: true })
    } else {
      // `status` has a default, but the generated create type still requires it.
      const data = { ...result.data, status: 'new' as const }
      await payload.create({ collection: 'submissions', data, overrideAccess: true })
    }
  } catch (err) {
    // An address already subscribed (also a race between two signups) answers as a new signup does,
    // so the response never reveals who is subscribed.
    if (result.kind === 'subscriber' && (await isAlreadySubscribed(payload, err, result.data.email))) {
      return reply(200, { ok: true })
    }
    payload.logger.error({ err, form }, 'Could not save a form submission')
    return reply(500, { ok: false })
  }

  return reply(200, { ok: true })
}

// The unique index on `email` surfaces as a ValidationError on that field. Payload's own email check raises the same
// error shape, so the address is looked up too: only a row that really exists counts as a repeat signup.
async function isAlreadySubscribed(payload: Payload, err: unknown, email: string): Promise<boolean> {
  if (!(err instanceof ValidationError)) return false
  const errors = (err.data as { errors?: { path?: string }[] } | null)?.errors ?? []
  if (!errors.some((e) => e.path === 'email')) return false
  try {
    const { totalDocs } = await payload.count({
      collection: 'subscribers',
      where: { email: { equals: email } },
      overrideAccess: true,
    })
    return totalDocs > 0
  } catch {
    return false
  }
}
