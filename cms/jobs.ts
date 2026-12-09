import { timingSafeEqual } from 'crypto'
import type { JobsConfig, PayloadRequest } from 'payload'

import { isEditorOrAdmin } from './access/roles'

// True when the request carries `Authorization: Bearer $CRON_SECRET`. Read on every call, so the secret can change
// without a restart; never true while CRON_SECRET is unset or empty.
function hasCronBearer(req: PayloadRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = Buffer.from(req.headers?.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * Scheduled publishing runs on Payload's jobs queue. There is no `autoRun`: instrumentation.ts calls
 * `/api/payload-jobs/run` every minute with the cron bearer, so jobs run inside a route handler (where revalidateTag
 * works). A queued schedulePublish job without `input.user` publishes with access overridden, so only editors and
 * admins may put one there, by any path: the jobs API (queue, cancel, run) and the `payload-jobs` collection itself
 * (REST, GraphQL, Local API with `overrideAccess: false`).
 */
export const jobsConfig: JobsConfig = {
  access: {
    queue: isEditorOrAdmin,
    cancel: isEditorOrAdmin,
    run: ({ req }) => isEditorOrAdmin({ req }) || hasCronBearer(req),
  },
  jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
    ...defaultJobsCollection,
    access: { read: isEditorOrAdmin, create: isEditorOrAdmin, update: isEditorOrAdmin, delete: isEditorOrAdmin },
  }),
}
