import {
  Forbidden,
  ValidationError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type FieldHook,
  type PayloadRequest,
  type Where,
} from 'payload'

import type { Post } from '@/payload-types'

import { hasRole } from '../access/roles'
import { capSlug, slugify, SLUG_MAX } from '../fields/slug'
import { readingTime } from '../readingTime'

// Anyone signed in who is not an editor or admin. Jobs and scripts run without a user and are not writers.
const isWriter = (req: PayloadRequest): boolean => Boolean(req.user) && !hasRole(req.user, 'editor', 'admin')

// The status the document is left in: the incoming `_status`, or on an update that doesn't send one, the current one.
const resultingStatus = (data: Partial<Post>, originalDoc: Partial<Post> | undefined) =>
  data._status ?? originalDoc?._status

/**
 * beforeOperation. A writer's updates always save as drafts: on a published post the edit becomes a pending draft
 * version and the live post is untouched, and a writer can never unpublish by saving `_status: 'draft'` without
 * the draft flag. A writer may restore a version only as a draft.
 *
 * The locale publish flags are dropped for writers too. Without localization, `unpublishAllLocales` (which REST
 * passes through from the query string) makes Payload overwrite the latest version in place, so a writer could
 * replace the published snapshot in the version history with their draft.
 */
export const writersSaveDrafts: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation === 'restoreVersion') {
    if (isWriter(req) && !args.draft) throw new Forbidden(req.t)
    // Payload only forces a draft restore's status after the hooks run; say so up front, for guardPublish.
    req.context.restoringAsDraft = Boolean(args.draft)
  }
  if ((operation === 'create' || operation === 'update') && isWriter(req)) {
    const stripped: Record<string, unknown> = { ...args }
    for (const flag of ['publishAllLocales', 'unpublishAllLocales', 'publishSpecificLocale']) delete stripped[flag]
    if (operation === 'update') stripped.draft = true
    return stripped as typeof args
  }
  return args
}

/** beforeChange. A writer can never leave a post published: not on create, update, bulk update or restore. */
export const guardPublish: CollectionBeforeChangeHook<Post> = ({ data, originalDoc, operation, req }) => {
  if (req.context.isRestoringVersion && req.context.restoringAsDraft) data._status = 'draft'
  if (!isWriter(req)) return data
  const status = operation === 'create' ? data._status : resultingStatus(data, originalDoc)
  if (status === 'published') throw new Forbidden(req.t)
  return data
}

/**
 * beforeChange. A writer's save cancels any pending scheduled publish of the post and puts it back in review.
 *
 * A scheduled publish job runs `update({ data: { _status: 'published' } })` as the editor who scheduled it, which
 * publishes the post's latest draft, whatever it holds by then. Without this, a writer could edit a post after an
 * editor scheduled it and have the unreviewed draft go live. Every writer save counts (draft, autosave, bulk update,
 * draft restore). The cancel runs in this save's transaction, so it is undone if the save fails. Scheduled
 * unpublishes are kept: they take content down, they never put the writer's draft live.
 */
export const cancelScheduleOnWriterEdit: CollectionBeforeChangeHook<Post> = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  if (operation !== 'update' || !isWriter(req) || originalDoc?.id === undefined) return data
  const id = String(originalDoc.id)
  const ids: (number | string)[] = Number.isFinite(Number(id)) ? [id, Number(id)] : [id]
  const { docs } = await req.payload.db.find<{ id: number | string; input?: { type?: string } }>({
    collection: 'payload-jobs',
    limit: 0,
    pagination: false,
    req,
    where: {
      and: [
        { taskSlug: { equals: 'schedulePublish' } },
        { 'input.doc.relationTo': { equals: 'posts' } },
        // The job stores the id as a string (#10481); match the number too, as Payload's schedule handler does.
        { 'input.doc.value': { in: ids } },
        { completedAt: { exists: false } },
        { hasError: { not_equals: true } },
      ],
    },
  })
  const publishes = docs.filter((job) => (job.input?.type ?? 'publish') === 'publish').map((job) => job.id)
  if (!publishes.length) return data
  // What payload.jobs.cancel writes, but on this request so it shares the save's transaction (jobs.cancel commits its
  // own, which would leave the schedule cancelled even if this save then failed).
  await req.payload.db.updateMany({
    collection: 'payload-jobs',
    where: { id: { in: publishes } },
    data: { completedAt: null, error: { cancelled: true }, hasError: true, processing: false, waitUntil: null },
    req,
    returning: false,
  })
  data.reviewStatus = 'in_review'
  return data
}

/** beforeChange. `createdBy` on create and `updatedBy` on every save, from the signed-in user. */
export const setAuthors: CollectionBeforeChangeHook<Post> = ({ data, operation, req }) => {
  if (!req.user) return data
  if (operation === 'create') data.createdBy = req.user.id
  data.updatedBy = req.user.id
  return data
}

/** beforeChange. Minutes to read, from the body. */
export const computeReadingTime: CollectionBeforeChangeHook<Post> = ({ data, originalDoc }) => {
  data.readingTime = readingTime((data.body ?? originalDoc?.body) as Parameters<typeof readingTime>[0])
  return data
}

/** beforeChange. On publish: `publishedAt` if it's empty, and `reviewStatus` back to draft for the next round. */
export const stampPublishedAt: CollectionBeforeChangeHook<Post> = ({ data, originalDoc, operation }) => {
  const status = operation === 'create' ? data._status : resultingStatus(data, originalDoc)
  if (status !== 'published') return data
  const current = data.publishedAt === undefined ? originalDoc?.publishedAt : data.publishedAt
  if (!current) data.publishedAt = new Date().toISOString()
  data.reviewStatus = 'draft'
  return data
}

type ReviewStatus = Post['reviewStatus']

// The only moves a writer may make: submitting a post for review, first time or after changes were requested.
const WRITER_MOVES: ReadonlyArray<[from: ReviewStatus, to: ReviewStatus]> = [
  ['draft', 'in_review'],
  ['changes_requested', 'in_review'],
]

/**
 * Field beforeChange for `reviewStatus`. Editors, admins and system writes (jobs, scripts: no user) may set any
 * status. A writer may only submit for review; any other change they send is ignored and the previous value kept.
 * Runs after the collection's beforeChange hooks, so a publish (stampPublishedAt sets `draft`) is an editor's change.
 */
export const reviewStatusTransition: FieldHook<Post, ReviewStatus | undefined> = ({ value, previousValue, req }) => {
  if (!isWriter(req) || value === undefined) return value
  const from: ReviewStatus = previousValue ?? 'draft'
  if (value === from) return value
  return WRITER_MOVES.some(([f, t]) => f === from && t === value) ? value : from
}

/**
 * beforeChange. Once a post has ever been published (its main row has `publishedAt`), every update recomputes
 * `previousSlugs` from the main row: the main row's list plus its current slug, without duplicates and without the
 * new slug. The main row is what the public has seen; `originalDoc` is the latest version, which may be a draft.
 * So a draft save stores the would-be list in its version, and the publish recomputes it; renames made while the
 * post is offline, by draft or by direct save, are still recorded, and draft autosaves don't pile up slugs.
 */
export const trackSlugChange: CollectionBeforeChangeHook<Post> = async ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || !originalDoc?.id) return data
  const main = await req.payload.db.findOne<Post>({
    collection: 'posts',
    where: { id: { equals: originalDoc.id } },
    req,
  })
  if (!main?.publishedAt) return data
  const newSlug = data.slug ?? originalDoc.slug
  const known = [...(main.previousSlugs ?? []), main.slug]
  data.previousSlugs = [...new Set(known)].filter((s) => s && s !== newSlug)
  return data
}

// True when another post uses `slug` now, or used it before. Checks both the live rows and the latest versions,
// since a draft may hold a slug that isn't live yet, and a live slug may differ from its post's newest draft.
async function slugTaken(req: PayloadRequest, slug: string, excludeID: number | string | undefined) {
  const where: Where = {
    and: [
      { or: [{ slug: { equals: slug } }, { previousSlugs: { in: [slug] } }] },
      ...(excludeID === undefined ? [] : [{ id: { not_equals: excludeID } }]),
    ],
  }
  for (const draft of [false, true]) {
    const { docs } = await req.payload.find({
      collection: 'posts',
      where,
      draft,
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: true,
      req,
    })
    if (docs.length) return true
  }
  return false
}

/**
 * Field beforeValidate for `slug`, replacing the shared slugField's hook.
 * - Typed: slugified, and rejected if another post uses it or used it before. One over SLUG_MAX characters is
 *   refused by the field's validator, not shortened.
 * - Left empty: generated from the title, capped at SLUG_MAX characters at a hyphen, with `-2`, `-3` and so on
 *   appended (within the cap) until it is free.
 * - Not sent on an update: the current slug is kept, rather than regenerated from a changed title.
 */
export const uniquePostSlug: FieldHook<Post, string | null | undefined> = async ({
  value,
  siblingData,
  originalDoc,
  operation,
  req,
}) => {
  const excludeID = operation === 'update' ? originalDoc?.id : undefined
  if (typeof value === 'string' && value.trim()) {
    const slug = slugify(value)
    if (slug && (await slugTaken(req, slug, excludeID))) {
      throw new ValidationError({
        collection: 'posts',
        errors: [{ path: 'slug', message: 'Another post uses this slug, or used it before. Choose another slug.' }],
        req,
      })
    }
    return slug
  }
  if (value === undefined && operation === 'update' && originalDoc?.slug) return originalDoc.slug
  const title = siblingData?.title ?? originalDoc?.title
  const base = typeof title === 'string' ? slugify(title) : ''
  if (!base) return value
  // Capped so the suffix fits too: a long title gives at most SLUG_MAX characters, `-2` included.
  for (let n = 1; ; n++) {
    const suffix = n === 1 ? '' : `-${n}`
    const candidate = capSlug(base, SLUG_MAX - suffix.length) + suffix
    if (!(await slugTaken(req, candidate, excludeID))) return candidate
  }
}
