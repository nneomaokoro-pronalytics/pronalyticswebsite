import { revalidatePath, revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeOperationHook,
  PayloadRequest,
} from 'payload'

import type { Post } from '@/payload-types'

// What Next throws when revalidateTag or revalidatePath runs outside a request (next/dist/server/web/spec-extension/
// revalidate.js): "Invariant: static generation store missing in revalidateTag ...".
const OUTSIDE_REQUEST = /static generation store missing/

/**
 * Runs a revalidation. Skipped when `context.disableRevalidate` is set (seeds and migrations). `revalidateTag` and
 * `revalidatePath` only work inside a request, so outside one (tests, scripts) that one error is logged at debug.
 * Any other failure is logged as an error: the caches never expire on their own, so a revalidation that fails
 * leaves stale content up (an unpublished post, say) until the next deploy.
 */
export function safeRevalidate(req: Pick<PayloadRequest, 'context' | 'payload'>, fn: () => void): void {
  if (req.context?.disableRevalidate) return
  try {
    fn()
  } catch (err) {
    if (err instanceof Error && OUTSIDE_REQUEST.test(err.message)) {
      req.payload.logger.debug({ err }, 'Skipped cache revalidation: not inside a request scope')
    } else {
      req.payload.logger.error({ err }, 'Cache revalidation failed: the public site may show stale content')
    }
  }
}

// Publishes and edits serve stale content while the page rebuilds; a takedown must not, so it expires at once.
const tagWith = (profile: 'max' | { expire: number }) => (name: string) => revalidateTag(name, profile)

/**
 * beforeOperation. Notes whether this save is a draft save, which writes only the versions table and so changes
 * nothing the public site shows. afterChange can't tell a draft save of a live post from an unpublish otherwise:
 * both leave `_status: 'draft'` on the returned doc and a published `previousDoc`.
 *
 * This mirrors Payload's own rule (operations/utilities/update.js): `draft` alone is not enough, because the admin's
 * bulk Publish sends `draft=true` with `{ _status: 'published' }`, and that does write the live row. A restore has no
 * `data`, so `draft` alone decides. A delete clears it, so a flag left by an earlier save on the same request can't hide it.
 */
export const noteDraftSave: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  const { draft, data } = args as { draft?: boolean; data?: { _status?: string } }
  // Reads run inside every save on the same request, so only the operations that write decide the flag.
  if (operation === 'create' || operation === 'update' || operation === 'restoreVersion') {
    req.context.isDraftSave = Boolean(draft) && data?._status !== 'published'
  } else if (operation === 'delete') {
    req.context.isDraftSave = false
  }
  return args
}

function revalidatePost(req: PayloadRequest, takedown: boolean, ...docs: (Partial<Post> | undefined)[]) {
  const tag = tagWith(takedown ? { expire: 0 } : 'max')
  const slugs = new Set<string>()
  for (const doc of docs) {
    if (!doc) continue
    if (doc.slug) slugs.add(doc.slug)
    for (const old of doc.previousSlugs ?? []) slugs.add(old)
  }
  safeRevalidate(req, () => {
    tag('posts')
    for (const slug of slugs) tag(`post:${slug}`)
    revalidatePath('/blog')
    for (const slug of slugs) revalidatePath(`/blog/${slug}`)
    revalidatePath('/sitemap.xml')
    revalidatePath('/blog/rss.xml')
  })
}

/**
 * afterChange and afterDelete. Revalidates when the live post changed: it is published now, or it was before (an
 * unpublish or a slug change), or a published post was deleted. Draft saves and autosaves only touch the versions
 * table and are ignored.
 */
export const revalidatePostHook: CollectionAfterChangeHook<Post> & CollectionAfterDeleteHook<Post> = ({
  doc,
  req,
  ...rest
}) => {
  if (req.context.isDraftSave) return doc
  const previousDoc = 'previousDoc' in rest ? (rest.previousDoc as Post | undefined) : undefined
  if (doc._status === 'published' || previousDoc?._status === 'published')
    revalidatePost(req, !('previousDoc' in rest) || doc._status !== 'published', doc, previousDoc)
  return doc
}

/** Categories and tags show on the blog page's chips, cards and filters. */
export const revalidateTaxonomyHook: CollectionAfterChangeHook & CollectionAfterDeleteHook = ({ doc, req }) => {
  const tag = tagWith('max')
  safeRevalidate(req, () => {
    for (const name of ['categories', 'tags', 'posts']) tag(name)
    revalidatePath('/blog')
  })
  return doc
}

/** Media shows in post covers and body images, which are cached with the post: a deleted or re-captioned image must reach them. */
export const revalidateMediaHook: CollectionAfterChangeHook & CollectionAfterDeleteHook = ({ doc, req }) => {
  safeRevalidate(req, () => {
    revalidateTag('posts', 'max')
    revalidatePath('/blog')
  })
  return doc
}
