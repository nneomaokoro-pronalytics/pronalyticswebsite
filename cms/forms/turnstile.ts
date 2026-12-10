const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

type VerifyArgs = {
  token: string
  secret: string
  remoteIP?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

// Asks Cloudflare whether a Turnstile token is genuine. Anything other than a clear `success: true` (a network error,
// a non-2xx answer, a timeout, a malformed body) counts as a failed check.
export async function verifyTurnstile({
  token,
  secret,
  remoteIP,
  fetchImpl = fetch,
  timeoutMs = 5000,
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
    if (!res.ok) return false
    const json: unknown = await Promise.race([res.json(), timedOut])
    return typeof json === 'object' && json !== null && (json as { success?: unknown }).success === true
  } catch {
    return false
  }
}
