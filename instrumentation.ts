// Runs scheduled jobs (scheduled publishing) once a minute by calling Payload's run endpoint over HTTP, so each job
// runs inside a route handler where revalidateTag works. Payload's `autoRun` would run them outside any request.
// Off when CRON_SECRET is unset, when JOBS_RUNNER=off (e.g. a second instance), and during `next build`.

const INTERVAL_MS = 60_000

export function register(): void {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  const secret = process.env.CRON_SECRET
  if (!secret || process.env.JOBS_RUNNER === 'off') return

  // Dev's hot reload can call register again in the same process; keep one interval.
  const g = globalThis as { __pronalyticsJobsRunner?: ReturnType<typeof setInterval> }
  if (g.__pronalyticsJobsRunner) return

  const url = `http://127.0.0.1:${process.env.PORT ?? 3000}/api/payload-jobs/run`
  g.__pronalyticsJobsRunner = setInterval(() => {
    fetch(url, { headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) console.warn(`[jobs] ${url} answered ${res.status}`)
      })
      .catch((err: unknown) => console.warn('[jobs] could not reach the run endpoint:', err))
  }, INTERVAL_MS)
  g.__pronalyticsJobsRunner.unref?.()
}
