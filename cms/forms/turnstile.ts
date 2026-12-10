const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

// Codes that mean the server is set up wrong (every check fails until someone fixes it), rather than one bad token.
// Cloudflare documents no hostname or sitekey mismatch code: a widget on the wrong hostname fails in the browser.
const CONFIG_ERRORS = ['missing-input-secret', 'invalid-input-secret']

type LogFn = (obj: Record<string, unknown>, msg: string) => void
export type TurnstileLogger = { warn: LogFn; info: LogFn }

type VerifyArgs = {
  token: string
  secret: string
  remoteIP?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
  logger?: TurnstileLogger
}

// Asks Cloudflare whether a Turnstile token is genuine. Anything other than a clear `success: true` (a network error,
// a non-2xx answer, a timeout, a malformed body) counts as a failed check. With a logger, a failure is logged with
// siteverify's error codes or status only: never the token, the secret or the visitor's IP.
export async function verifyTurnstile({
  token,
  secret,
  remoteIP,
  fetchImpl = fetch,
  timeoutMs = 5000,
  logger,
}: VerifyArgs): Promise<boolean> {
  const signal = AbortSignal.timeout(timeoutMs)
  // Races every await against the timeout, so a fetch that ignores the signal still cannot hang the request.
  const timedOut = new Promise<never>((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  })
  timedOut.catch(() => {})

  const body = new FormData()
  body.append('secret', secret)
  body.append('response', token)
  if (remoteIP) body.append('remoteip', remoteIP)

  try {
    const res = await Promise.race([fetchImpl(SITEVERIFY, { method: 'POST', body, signal }), timedOut])
    if (!res.ok) {
      logger?.warn({ status: res.status }, 'Turnstile siteverify answered with an error status')
      return false
    }
    const json: unknown = await Promise.race([res.json(), timedOut])
    const result = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : {}
    if (result.success === true) return true

    const raw = result['error-codes']
    const codes = Array.isArray(raw) ? raw.filter((c): c is string => typeof c === 'string') : []
    if (codes.some((c) => CONFIG_ERRORS.includes(c))) {
      logger?.warn({ codes }, 'Turnstile rejected the secret key: check TURNSTILE_SECRET_KEY')
    } else {
      logger?.info({ codes }, 'Turnstile check failed')
    }
    return false
  } catch (err) {
    const reason = err instanceof Error ? err.name : 'unknown'
    logger?.warn({ reason }, 'Turnstile siteverify could not be reached')
    return false
  }
}
