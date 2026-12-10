import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { contextFields, postForm } from '@/components/forms/post-form'

describe('contextFields', () => {
  test('the path and each utm value present, in a fixed order, and nothing else', () => {
    expect(contextFields('https://pronalytics.ng/nrs-e-invoicing?utm_source=li&utm_campaign=nrs&x=1')).toEqual([
      ['source_path', '/nrs-e-invoicing'],
      ['utm_source', 'li'],
      ['utm_campaign', 'nrs'],
    ])
  })
  test('no query string gives only the path', () => {
    expect(contextFields('https://pronalytics.ng/contact')).toEqual([['source_path', '/contact']])
  })
})

// The tests run in Node: no DOM, so the form, FormData(form), location and window.turnstile are stand-ins.
describe('postForm', () => {
  const reset = vi.fn()
  const fetchMock = vi.fn()

  /** A form with these fields and, when `widgetId` is given, a Turnstile box carrying that id. */
  const fakeForm = (fields: [string, string][], widgetId?: string) =>
    ({
      fields,
      querySelector: (sel: string) =>
        sel === '.px-turnstile' && widgetId
          ? { getAttribute: (name: string) => (name === 'data-widget-id' ? widgetId : null) }
          : null,
    }) as unknown as HTMLFormElement

  const reply = (status: number, body: string) => new Response(body, { status })

  beforeEach(() => {
    // Node's FormData refuses a form argument; this one copies the fake form's fields.
    class FormFormData extends FormData {
      constructor(form?: { fields: [string, string][] }) {
        super()
        for (const [k, v] of form?.fields ?? []) this.append(k, v)
      }
    }
    vi.stubGlobal('FormData', FormFormData)
    vi.stubGlobal('location', { href: 'https://pronalytics.ng/contact?utm_campaign=test' })
    vi.stubGlobal('window', { turnstile: { reset } })
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    reset.mockReset()
    fetchMock.mockReset()
  })

  test('a 200 { ok: true } resolves ok, posting the fields with the page context, and leaves the widget alone', async () => {
    fetchMock.mockResolvedValue(reply(200, '{"ok":true}'))
    const res = await postForm(fakeForm([['email', 'a@b.co']], 'w1'), '/forms/contact')

    expect(res).toEqual({ ok: true })
    expect(reset).not.toHaveBeenCalled()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/forms/contact')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ Accept: 'application/json' })
    const body = init.body as FormData
    expect(body.get('email')).toBe('a@b.co')
    expect(body.get('source_path')).toBe('/contact')
    expect(body.get('utm_campaign')).toBe('test')
  })

  test('a 400 with errors resolves { ok: false, errors } and resets the widget by its id', async () => {
    const errors = { email: 'Enter a valid email address.' }
    fetchMock.mockResolvedValue(reply(400, JSON.stringify({ ok: false, errors })))

    await expect(postForm(fakeForm([], 'w1'), '/forms/contact')).resolves.toEqual({ ok: false, errors })
    expect(reset).toHaveBeenCalledWith('w1')
  })

  test('a network error resolves { ok: false } rather than rejecting', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(postForm(fakeForm([], 'w1'), '/forms/contact')).resolves.toEqual({ ok: false })
    expect(reset).toHaveBeenCalledWith('w1')
  })

  test('a reply that is not JSON resolves { ok: false }', async () => {
    fetchMock.mockResolvedValue(reply(502, '<html>Bad gateway</html>'))

    await expect(postForm(fakeForm([]), '/forms/contact')).resolves.toEqual({ ok: false })
  })

  test('without a Turnstile box a failure resets nothing', async () => {
    fetchMock.mockResolvedValue(reply(403, '{"ok":false,"error":"verification"}'))

    await expect(postForm(fakeForm([]), '/forms/contact')).resolves.toEqual({ ok: false })
    expect(reset).not.toHaveBeenCalled()
  })
})
