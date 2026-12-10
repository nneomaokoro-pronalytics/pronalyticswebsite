import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'

/**
 * Cloudflare Access is the CMS's second factor, but it only guards traffic that passes through Cloudflare: the app is
 * also reachable at its App Platform hostname. So proxy.ts checks, on `/admin*` and `/api*`, the token Access adds to
 * every request it lets through (`Cf-Access-Jwt-Assertion`, an RS256 JWT signed by the team's keys). Without a valid
 * one the request never reaches Payload.
 */

export const ACCESS_HEADER = 'cf-access-jwt-assertion'

export type AccessSettings = {
  /** On in production unless CF_ACCESS_ENFORCE=off (the escape hatch until Access is set up). */
  enforce: boolean
  /** The Zero Trust team domain, e.g. `pronalytics.cloudflareaccess.com`. */
  teamDomain: string
  /** The Access application's Audience (AUD) tag. */
  aud: string
}

export function accessSettingsFromEnv(env: Record<string, string | undefined> = process.env): AccessSettings {
  return {
    enforce: env.NODE_ENV === 'production' && env.CF_ACCESS_ENFORCE !== 'off',
    // Tolerate a pasted URL: the issuer and the certs URL are built from the bare host.
    teamDomain: (env.CF_ACCESS_TEAM_DOMAIN ?? '')
      .trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/+$/, ''),
    aud: (env.CF_ACCESS_AUD ?? '').trim(),
  }
}

/**
 * Requests that never pass through Cloudflare, or that must stay public, go through without a token:
 * - the jobs run endpoint: instrumentation.ts calls it on 127.0.0.1 with the cron bearer, which the endpoint checks;
 * - reading an uploaded image (`GET`/`HEAD /api/media/file/*`): public images when they are stored on disk, not R2.
 */
export function isExempt(method: string, pathname: string): boolean {
  if (pathname === '/api/payload-jobs/run') return true
  return (method === 'GET' || method === 'HEAD') && pathname.startsWith('/api/media/file/')
}

// One key set per team domain for the life of the process: jose caches the keys and refetches them on rotation.
const keySets = new Map<string, JWTVerifyGetKey>()

function remoteKeys(teamDomain: string): JWTVerifyGetKey {
  let keys = keySets.get(teamDomain)
  if (!keys) {
    keys = createRemoteJWKSet(new URL(`https://${teamDomain}/cdn-cgi/access/certs`))
    keySets.set(teamDomain, keys)
  }
  return keys
}

/** True when `token` is an RS256 JWT from this team's Access, for this application, and not expired. */
export async function verifyAccessToken(
  token: string,
  settings: Pick<AccessSettings, 'teamDomain' | 'aud'>,
  keys: JWTVerifyGetKey = remoteKeys(settings.teamDomain),
): Promise<boolean> {
  try {
    await jwtVerify(token, keys, {
      algorithms: ['RS256'],
      audience: settings.aud,
      issuer: `https://${settings.teamDomain}`,
    })
    return true
  } catch {
    return false
  }
}

export type AccessVerdict = 'allow' | 'forbidden' | 'misconfigured'

let warnedMisconfigured = false

/**
 * What proxy.ts does with a request to `/admin*` or `/api*`. Enforcing without the team domain or AUD fails closed
 * (`misconfigured`, a 503) rather than letting everything through; the first such request logs why.
 */
export async function accessVerdict(
  request: { method: string; pathname: string; token: string | null },
  settings: AccessSettings = accessSettingsFromEnv(),
  keys?: JWTVerifyGetKey,
): Promise<AccessVerdict> {
  if (!settings.enforce || isExempt(request.method, request.pathname)) return 'allow'
  if (!settings.teamDomain || !settings.aud) {
    if (!warnedMisconfigured) {
      warnedMisconfigured = true
      console.error(
        '[access] CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD must be set in production: /admin and /api answer 503 ' +
          'until they are (or set CF_ACCESS_ENFORCE=off while Cloudflare Access is not set up yet).',
      )
    }
    return 'misconfigured'
  }
  if (!request.token) return 'forbidden'
  return (await verifyAccessToken(request.token, settings, keys)) ? 'allow' : 'forbidden'
}
