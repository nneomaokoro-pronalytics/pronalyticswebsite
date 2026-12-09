import type { Payload } from 'payload'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { getTestPayload, makeUser, resetDb, TEST_PASSWORD } from './helpers'

// The route handlers read the request's headers and draft mode through next/headers, which only exist inside a
// Next request: stand them in.
const { state } = vi.hoisted(() => ({
  state: {
    headers: new Headers(),
    enable: undefined as unknown as () => void,
    disable: undefined as unknown as () => void,
  },
}))
vi.mock('next/headers', () => ({
  headers: async () => state.headers,
  draftMode: async () => ({ isEnabled: false, enable: state.enable, disable: state.disable }),
}))

import { GET as exitPreview } from '@/app/(payload)/api/preview/exit/route'
import { GET as preview } from '@/app/(payload)/api/preview/route'

let payload: Payload

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  state.headers = new Headers()
  state.enable = vi.fn()
  state.disable = vi.fn()
})

afterEach(async () => {
  await resetDb(payload)
})

async function logIn(role: 'writer' | 'editor') {
  const user = await makeUser(payload, role)
  const { token } = await payload.login({ collection: 'users', data: { email: user.email, password: TEST_PASSWORD } })
  state.headers = new Headers({ Authorization: `JWT ${token}` })
}

const req = (qs: string) => new Request(`http://localhost:3000/api/preview${qs}`)

describe('GET /api/preview', () => {
  test('without a CMS session: 401, and draft mode stays off', async () => {
    const res = await preview(req('?slug=a-post'))
    expect(res.status).toBe(401)
    expect(await res.text()).toBe('Log in to the CMS to preview drafts')
    expect(state.enable).not.toHaveBeenCalled()
  })

  test('with a bad slug: 400', async () => {
    await logIn('editor')
    for (const qs of [
      '',
      '?slug=',
      '?slug=Bad%20Slug',
      '?slug=..%2Fadmin',
      '?slug=%3Cscript%3E',
      `?slug=${'a'.repeat(121)}`,
    ]) {
      expect((await preview(req(qs))).status).toBe(400)
    }
    expect(state.enable).not.toHaveBeenCalled()
  })

  test('a logged-in writer gets draft mode and a redirect to the article', async () => {
    await logIn('writer')
    const res = await preview(req('?slug=a-post'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('/blog/a-post')
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(state.enable).toHaveBeenCalledOnce()
  })

  test('a forged or expired token is not a session', async () => {
    state.headers = new Headers({ Authorization: 'JWT not-a-token' })
    expect((await preview(req('?slug=a-post'))).status).toBe(401)
    expect(state.enable).not.toHaveBeenCalled()
  })
})

describe('GET /api/preview/exit', () => {
  test('turns draft mode off and goes back to the article, or the blog', async () => {
    const res = await exitPreview(new Request('http://localhost:3000/api/preview/exit?slug=a-post'))
    expect(res.headers.get('location')).toBe('/blog/a-post')
    expect(state.disable).toHaveBeenCalledOnce()
    const bad = await exitPreview(new Request('http://localhost:3000/api/preview/exit?slug=https://evil.example'))
    expect(bad.headers.get('location')).toBe('/blog')
  })
})
