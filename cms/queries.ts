import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import config from '@payload-config'
import type { Category, Media, Post, Tag, User } from '@/payload-types'

import { hasRole } from './access/roles'
import { isSlug } from './fields/slug'
import { buildSearchWhere } from './search'

// The public site reads the main `posts` row, which holds the live state: draft saves (every writer save and every
// autosave) only write the versions table. So public queries filter on `_status` and never pass `draft: true`.
// Only the preview variant of getPostBySlug does, and it skips the cache.

export const PAGE_SIZE = 12

export type ListParams = { category?: string; tag?: string; q?: string; page: number }

export type PostSummary = Pick<Post, 'id' | 'title' | 'slug' | 'excerpt' | 'publishedAt' | 'readingTime'> & {
  category: Pick<Category, 'name' | 'slug' | 'theme' | 'icon'>
  // srcSet offers the `card` and `hero` sizes when both were made; the lead story uses it, the cards don't.
  cover: { url: string; alt: string; width: number; height: number; srcSet?: string } | null
}

const published: Where = { _status: { equals: 'published' } }

const SUMMARY_SELECT = {
  title: true,
  slug: true,
  excerpt: true,
  publishedAt: true,
  readingTime: true,
  category: true,
  coverImage: true,
} as const

// A cover that was deleted comes back as a bare id or null, not a document. Small images aren't upscaled, so a
// missing `card` size falls back to the original upload.
function toCover(image: Post['coverImage']): PostSummary['cover'] {
  if (!image || typeof image !== 'object') return null
  const media: Media = image
  const card = media.sizes?.card
  const url = card?.url || media.url
  if (!url) return null
  const sized = Boolean(card?.url)
  const hero = media.sizes?.hero
  const srcSet =
    card?.url && card.width && hero?.url && hero.width ? `${card.url} ${card.width}w, ${hero.url} ${hero.width}w` : undefined
  return {
    url,
    alt: media.alt,
    width: (sized ? card?.width : media.width) ?? 0,
    height: (sized ? card?.height : media.height) ?? 0,
    ...(srcSet ? { srcSet } : {}),
  }
}

// What the summary queries select: not a whole Post.
type SummarySource = Pick<
  Post,
  'id' | 'title' | 'slug' | 'excerpt' | 'publishedAt' | 'readingTime' | 'category' | 'coverImage'
>

function toSummary(doc: SummarySource): PostSummary | null {
  const { category } = doc
  if (!category || typeof category !== 'object') return null
  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt,
    publishedAt: doc.publishedAt,
    readingTime: doc.readingTime,
    category: { name: category.name, slug: category.slug, theme: category.theme, icon: category.icon },
    cover: toCover(doc.coverImage),
  }
}

const categoryId = (post: Post) => (typeof post.category === 'object' ? post.category.id : post.category)

const toSummaries = (docs: SummarySource[]) => docs.map(toSummary).filter((s): s is PostSummary => s !== null)

export async function _getPostList(p: ListParams) {
  const payload = await getPayload({ config })
  const unfiltered = !p.category && !p.tag && !p.q?.trim()
  const find = (where: Where, extra: { page?: number; limit: number }) =>
    payload.find({
      collection: 'posts',
      where,
      sort: '-publishedAt',
      depth: 1,
      select: SUMMARY_SELECT,
      overrideAccess: true,
      ...extra,
    })

  // On the unfiltered list the lead story is the newest featured post (or just the newest), and it is kept out of
  // the grid on every page, so the pages stay full: a lead plus 12 cards on page 1, then 12 per page.
  let leadDoc: SummarySource | undefined
  if (unfiltered) {
    const featured = await find({ and: [published, { featured: { equals: true } }] }, { limit: 1 })
    leadDoc = featured.docs[0] ?? (await find(published, { limit: 1 })).docs[0]
  }
  const lead = leadDoc ? toSummary(leadDoc) : null

  const and: Where[] = [published]
  if (leadDoc) and.push({ id: { not_equals: leadDoc.id } })
  if (p.category) and.push({ 'category.slug': { equals: p.category } })
  if (p.tag) and.push({ 'tags.slug': { equals: p.tag } })
  if (p.q?.trim()) and.push(buildSearchWhere(p.q))

  const result = await find({ and }, { page: p.page, limit: PAGE_SIZE })
  return {
    docs: toSummaries(result.docs),
    page: result.page ?? p.page,
    totalPages: Math.max(result.totalPages, 1),
    // The lead is not in the grid query's count, but it is one of the posts.
    totalDocs: result.totalDocs + (lead ? 1 : 0),
    featured: p.page === 1 ? lead : null,
  }
}

export async function _getPostBySlug(slug: string, opts: { draft?: boolean } = {}): Promise<Post | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: opts.draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
    draft: Boolean(opts.draft),
    depth: 2,
    limit: 1,
    // Access is overridden, so keep the editors' notes out of the public render, and show only an author's name.
    select: { reviewNotes: false },
    populate: { users: { name: true } },
    overrideAccess: true,
  })
  return docs[0] ?? null
}

export async function _findPostByPreviousSlug(slug: string): Promise<string | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [published, { previousSlugs: { equals: slug } }] },
    depth: 0,
    limit: 1,
    select: { slug: true },
    overrideAccess: true,
  })
  return docs[0]?.slug ?? null
}

export async function _getRelatedPosts(post: Post, n = 3): Promise<PostSummary[]> {
  const payload = await getPayload({ config })
  const find = (where: Where[], limit: number) =>
    payload.find({
      collection: 'posts',
      where: { and: [published, { id: { not_equals: post.id } }, ...where] },
      sort: '-publishedAt',
      depth: 1,
      limit,
      select: SUMMARY_SELECT,
      overrideAccess: true,
    })
  const same = toSummaries((await find([{ category: { equals: categoryId(post) } }], n)).docs)
  if (same.length >= n) return same
  const taken = same.map((s) => s.id)
  const rest = await find(taken.length ? [{ id: { not_in: taken } }] : [], n - same.length)
  return [...same, ...toSummaries(rest.docs)]
}

export async function _getActiveCategories(): Promise<Category[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: published,
    pagination: false,
    depth: 0,
    select: { category: true },
    overrideAccess: true,
  })
  const ids = [...new Set(docs.map((d) => d.category as string))]
  if (!ids.length) return []
  const categories = await payload.find({
    collection: 'categories',
    where: { id: { in: ids } },
    sort: 'order',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  return categories.docs
}

export type TagSummary = Pick<Tag, 'id' | 'name' | 'slug'>

export async function _getTags(): Promise<TagSummary[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tags',
    sort: 'name',
    pagination: false,
    depth: 0,
    select: { name: true, slug: true },
    overrideAccess: true,
  })
  return docs.map((t) => ({ id: t.id, name: t.name, slug: t.slug }))
}

/** The category with this slug, if at least one published post uses it; otherwise null. */
export async function _getActiveCategoryBySlug(slug: string): Promise<Category | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const category = docs[0]
  if (!category) return null
  const { totalDocs } = await payload.count({
    collection: 'posts',
    where: { and: [published, { category: { equals: category.id } }] },
    overrideAccess: true,
  })
  return totalDocs > 0 ? category : null
}

export async function _getTagBySlug(slug: string): Promise<Tag | null> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

export async function _getAllPublishedForSitemap(): Promise<{ slug: string; updatedAt: string }[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: published,
    sort: '-publishedAt',
    pagination: false,
    depth: 0,
    select: { slug: true, updatedAt: true },
    overrideAccess: true,
  })
  return docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt }))
}

export async function _getLatestForFeed(n = 30): Promise<PostSummary[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: published,
    sort: '-publishedAt',
    limit: n,
    depth: 1,
    select: SUMMARY_SELECT,
    overrideAccess: true,
  })
  return toSummaries(docs)
}

// Cached versions. Every argument is part of the key, so different filters, pages and slugs never share an entry; the
// tags are what the revalidation hooks clear, so an edit in the admin shows at once.
//
// The tags alone can't keep the pages true to the database: Next records a revalidated tag only in the server's memory
// (the entries themselves are on disk), so a restart forgets it, and a change made outside the server (a script such as
// cms:import-legacy, a migration, SQL) clears nothing. CACHE_SECONDS bounds how long any of that can show: an entry
// older than it is served once more while it refreshes from the database.
const CACHE_SECONDS = 60
const cacheOptions = (tags: string[]) => ({ tags, revalidate: CACHE_SECONDS })

// Anonymous requests choose the arguments below, and every distinct cached call is a permanent entry on disk. So the
// cache holds only what exists: a post is cached by slug only when its slug is in the cached list of published
// slugs, and a list is cached only for a category or tag that exists. Anything else runs uncached, and a lookup that
// finds nothing leaves no entry. `q` is never cached, and pages stop being cached past MAX_CACHED_PAGE.
//
// A miss against a cached list is checked again uncached, because after a publish (revalidated with 'max') the first
// request may still see the old list: so a post, category or tag published a moment ago resolves at once.
const MAX_CACHED_PAGE = 1000

export const getAllPublishedForSitemap = () =>
  unstable_cache(() => _getAllPublishedForSitemap(), ['sitemap-posts'], cacheOptions(['posts']))()

const getPublishedSlugs = async () => new Set((await getAllPublishedForSitemap()).map((p) => p.slug))

export const getActiveCategories = () =>
  unstable_cache(() => _getActiveCategories(), ['active-categories'], cacheOptions(['posts', 'categories']))()

/** Every tag, by name. Creating, renaming or deleting a tag revalidates `tags` (revalidateTaxonomyHook). */
export const getTags = () => unstable_cache(() => _getTags(), ['all-tags'], cacheOptions(['tags']))()

/** A category the blog can filter by: it exists and has a published post. Null for anything else. */
export async function getActiveCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isSlug(slug)) return null
  const cached = (await getActiveCategories()).find((c) => c.slug === slug)
  return cached ?? _getActiveCategoryBySlug(slug)
}

export async function getTagBySlug(slug: string): Promise<TagSummary | null> {
  if (!isSlug(slug)) return null
  const cached = (await getTags()).find((t) => t.slug === slug)
  return cached ?? _getTagBySlug(slug)
}

export async function getPostList(p: ListParams) {
  const cacheable =
    !p.q?.trim() &&
    p.page <= MAX_CACHED_PAGE &&
    (!p.category || (await getActiveCategories()).some((c) => c.slug === p.category)) &&
    (!p.tag || (await getTags()).some((t) => t.slug === p.tag))
  if (!cacheable) return _getPostList(p)
  return unstable_cache(
    () => _getPostList(p),
    ['post-list', JSON.stringify([p.category, p.tag, p.page])],
    cacheOptions(['posts']),
  )()
}

export async function getPostBySlug(slug: string, opts: { draft?: boolean } = {}): Promise<Post | null> {
  if (opts.draft) return _getPostBySlug(slug, opts)
  if (!isSlug(slug)) return null
  if (!(await getPublishedSlugs()).has(slug)) return _getPostBySlug(slug)
  return unstable_cache(() => _getPostBySlug(slug), ['post-by-slug', slug], cacheOptions(['posts', `post:${slug}`]))()
}

/**
 * What a logged-in CMS user sees when previewing `slug`: the latest draft if they may read it (editors and admins
 * any, writers only their own posts), otherwise just the published version, which anyone may read. A writer
 * previewing someone else's post therefore never sees that post's unpublished changes. Never cached.
 */
export async function getPreviewPost(slug: string, user: User): Promise<Post | null> {
  if (!isSlug(slug)) return null
  const draft = await _getPostBySlug(slug, { draft: true })
  if (draft) {
    const author = typeof draft.createdBy === 'object' ? draft.createdBy?.id : draft.createdBy
    if (hasRole(user, 'editor', 'admin') || (author != null && author === user.id)) return draft
  }
  return _getPostBySlug(slug)
}

/** Only asked after getPostBySlug missed, so never cached: any slug-shaped URL reaches it. */
export const findPostByPreviousSlug = async (slug: string) => (isSlug(slug) ? _findPostByPreviousSlug(slug) : null)

export const getRelatedPosts = (post: Post, n = 3) =>
  unstable_cache(
    () => _getRelatedPosts(post, n),
    ['related-posts', String(post.id), String(categoryId(post)), String(n)],
    cacheOptions(['posts', `post:${post.slug}`]),
  )()

export const getLatestForFeed = (n = 30) =>
  unstable_cache(() => _getLatestForFeed(n), ['feed-posts', String(n)], cacheOptions(['posts']))()
