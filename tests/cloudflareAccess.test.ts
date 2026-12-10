import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey, type KeyLike } from 'jose'
import { NextRequest } from 'next/server'
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'

import { accessSettingsFromEnv, accessVerdict, isExempt, type AccessSettings } from '@/cms/access/cloudflare'
import { proxy } from '@/proxy'

const TEAM = 'pronalytics.cloudflareaccess.com'
const AUD = 'aud-tag-for-the-cms-application'
const settings: AccessSettings = { enforce: true, teamDomain: TEAM, aud: AUD }

let privateKey: KeyLike
let otherKey: KeyLike
let keys: JWTVerifyGetKey

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey
  otherKey = (await generateKeyPair('RS256')).privateKey
  keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'RS256' }] })
})

function token(claims: { aud?: string; iss?: string; exp?: string | number } = {}, key = privateKey) {
  return new SignJWT({ email: 'editor@pronalytics.ng' })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuedAt()
    .setAudience(claims.aud ?? AUD)
    .setIssuer(claims.iss ?? `https://${TEAM}`)
    .setExpirationTime(claims.exp ?? '1h')
    .sign(key)
}

const verdict = (t: string | null, path = '/api/users/me', method = 'GET', s = settings) =>
  accessVerdict({ method, pathname: path, token: t }, s, keys)

describe('accessVerdict', () => {
  test('a valid Access token passes, on /admin and /api', async () => {
    const t = await token()
    expect(await verdict(t)).toBe('allow')
    expect(await verdict(t, '/admin', 'GET')).toBe('allow')
    expect(await verdict(t, '/api/users/login', 'POST')).toBe('allow')
  })

  test('a missing token, a wrong audience, a wrong issuer, an expired token or a foreign key is refused', async () => {
    expect(await verdict(null)).toBe('forbidden')
    expect(await verdict('')).toBe('forbidden')
    expect(await verdict('not-a-jwt')).toBe('forbidden')
    expect(await verdict(await token({ aud: 'another-application' }))).toBe('forbidden')
    expect(await verdict(await token({ iss: 'https://evil.cloudflareaccess.com' }))).toBe('forbidden')
    expect(await verdict(await token({ exp: Math.floor(Date.now() / 1000) - 60 }))).toBe('forbidden')
    expect(await verdict(await token({}, otherKey))).toBe('forbidden')
  })

  test('only an RS256 token is accepted', async () => {
    const hs = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setAudience(AUD)
      .setIssuer(`https://${TEAM}`)
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('a shared secret that is long enough for hs256'))
    expect(await verdict(hs)).toBe('forbidden')
  })

  test('the jobs run endpoint and reading media files need no token', async () => {
    expect(await verdict(null, '/api/payload-jobs/run', 'GET')).toBe('allow')
    expect(await verdict(null, '/api/media/file/photo.webp', 'GET')).toBe('allow')
    expect(await verdict(null, '/api/media/file/photo.webp', 'HEAD')).toBe('allow')
  })

  test('nothing else is exempt: writing media, the media API, other job routes, login', async () => {
    expect(await verdict(null, '/api/media/file/photo.webp', 'POST')).toBe('forbidden')
    expect(await verdict(null, '/api/media/file/photo.webp', 'DELETE')).toBe('forbidden')
    expect(await verdict(null, '/api/media', 'GET')).toBe('forbidden')
    expect(await verdict(null, '/api/payload-jobs/run/extra', 'GET')).toBe('forbidden')
    expect(await verdict(null, '/api/payload-jobs', 'GET')).toBe('forbidden')
    expect(await verdict(null, '/api/users/login', 'POST')).toBe('forbidden')
    expect(isExempt('GET', '/api/media/files/x')).toBe(false)
  })

  test('with enforcement off (development, or CF_ACCESS_ENFORCE=off) everything passes', async () => {
    expect(await verdict(null, '/api/users/login', 'POST', { ...settings, enforce: false })).toBe('allow')
  })

  test('enforcing without the team domain or AUD fails closed, and says why once', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const t = await token()
    expect(await verdict(t, '/admin', 'GET', { ...settings, aud: '' })).toBe('misconfigured')
    expect(await verdict(t, '/admin', 'GET', { ...settings, teamDomain: '' })).toBe('misconfigured')
    expect(log.mock.calls.length).toBeLessThanOrEqual(1)
    log.mockRestore()
  })
})

describe('accessSettingsFromEnv', () => {
  test('enforces in production unless CF_ACCESS_ENFORCE=off, and never outside production', () => {
    expect(accessSettingsFromEnv({ NODE_ENV: 'production' }).enforce).toBe(true)
    expect(accessSettingsFromEnv({ NODE_ENV: 'production', CF_ACCESS_ENFORCE: 'off' }).enforce).toBe(false)
    expect(accessSettingsFromEnv({ NODE_ENV: 'production', CF_ACCESS_ENFORCE: 'on' }).enforce).toBe(true)
    expect(accessSettingsFromEnv({ NODE_ENV: 'development' }).enforce).toBe(false)
    expect(accessSettingsFromEnv({ NODE_ENV: 'test' }).enforce).toBe(false)
  })

  test('reads a bare team domain from a pasted URL', () => {
    const s = accessSettingsFromEnv({ CF_ACCESS_TEAM_DOMAIN: ' https://pronalytics.cloudflareaccess.com/ ' })
    expect(s.teamDomain).toBe(TEAM)
  })
})

describe('proxy', () => {
  const saved = { ...process.env }
  afterEach(() => {
    for (const key of ['NODE_ENV', 'CF_ACCESS_ENFORCE', 'CF_ACCESS_TEAM_DOMAIN', 'CF_ACCESS_AUD']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  })
  const env = process.env as Record<string, string | undefined>

  test('outside production it lets requests through', async () => {
    const res = await proxy(new NextRequest('http://localhost:3000/api/users/login', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(res.headers.get('x-middleware-next')).toBe('1')
  })

  test('in production it answers 403 without a token, and 503 when Access is not configured', async () => {
    env.NODE_ENV = 'production'
    env.CF_ACCESS_TEAM_DOMAIN = TEAM
    env.CF_ACCESS_AUD = AUD
    const forbidden = await proxy(new NextRequest('https://app.ondigitalocean.app/api/users/login', { method: 'POST' }))
    expect(forbidden.status).toBe(403)
    expect(forbidden.headers.get('cache-control')).toBe('no-store')

    delete env.CF_ACCESS_AUD
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect((await proxy(new NextRequest('https://app.ondigitalocean.app/admin'))).status).toBe(503)
    log.mockRestore()

    env.CF_ACCESS_ENFORCE = 'off'
    expect((await proxy(new NextRequest('https://app.ondigitalocean.app/admin'))).status).toBe(200)
  })
})
