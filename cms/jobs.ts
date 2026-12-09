import { timingSafeEqual } from 'crypto'
import type { CollectionBeforeChangeHook, JobsConfig, PayloadRequest } from 'payload'

import { hasRole, isEditorOrAdmin } from './access/roles'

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
 * A schedulePublish job runs as `input.user`, or with access overridden when there is none. An editor creating or
 * editing a job through the collection (REST, GraphQL) could otherwise name anyone, an admin included, and have the
 * publish recorded as theirs. So for anyone but an admin, `input.user` is always the signed-in user. Payload's own
 * scheduling (the admin's schedule drawer) already sets it that way, and writes through the database directly.
 */
const pinScheduleUser: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (!req.user || hasRole(req.user, 'admin')) return data
  if (data.input === undefined && data.taskSlug === undefined) return data
  if ((data.taskSlug ?? originalDoc?.taskSlug) !== 'schedulePublish') return data
  const input = data.input ?? originalDoc?.input
  const base = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  data.input = { ...base, user: { relationTo: req.user.collection ?? 'users', value: req.user.id } }
  return data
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
  jobsCollectionOverrides: ({ defaultJobsCollection }) => {
    // Payload's own beforeChange hooks (today one: it keeps a cancelled job cancelled) run first, in order, each on
    // the data the one before returned. They are combined into one function because Payload warns at startup about
    // any extra jobs-collection hook: such hooks don't run for the queue's direct database writes, which is fine
    // here, as those never come from a user.
    const defaults = defaultJobsCollection.hooks?.beforeChange ?? []
    const beforeChange: CollectionBeforeChangeHook = async (args) => {
      let data = args.data
      for (const hook of defaults) data = (await hook({ ...args, data })) ?? data
      return pinScheduleUser({ ...args, data })
    }
    return {
      ...defaultJobsCollection,
      access: { read: isEditorOrAdmin, create: isEditorOrAdmin, update: isEditorOrAdmin, delete: isEditorOrAdmin },
      hooks: { ...defaultJobsCollection.hooks, beforeChange: [beforeChange] },
    }
  },
}
