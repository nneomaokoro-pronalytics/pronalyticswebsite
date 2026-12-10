import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'

import type { Category, Post } from '@/payload-types'

import { getTestPayload, makeCategory, makeUser, postData, resetDb } from './helpers'

// A pass-through by default: every read hits the database, and each call records the cache key it would use.
const { unstable_cache } = vi.hoisted(() => ({
  unstable_cache: vi.fn((fn: unknown, _keys?: string[], _opts?: unknown): unknown => fn),
}))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn(), unstable_cache }))

import {
  _findPostByPreviousSlug,
  _getActiveCategories,
  _getAllPublishedForSitemap,
  _getLatestForFeed,
  _getPostBySlug,
  _getPostList,
  _getRelatedPosts,
  _getTagBySlug,
  findPostByPreviousSlug,
  getActiveCategoryBySlug,
  getPostBySlug,
  getPostList,
  getPreviewPost,
  getTagBySlug,
} from '@/cms/queries'

let payload: Payload
let category: Category
let png: Buffer

beforeAll(async () => {
  png = await sharp({ create: { width: 2000, height: 1400, channels: 3, background: '#335577' } })
    .png()
    .toBuffer()
})

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  category = await makeCategory(payload)
})

afterEach(async () => {
  await resetDb(payload)
})

// The newest post is n = 1; each is one day older than the one before.
const publishedAt = (n: number) => new Date(Date.UTC(2026, 10, 30 - n, 9)).toISOString()

async function publish(n: number, overrides: Record<string, unknown> = {}): Promise<Post> {
  return payload.create({
    collection: 'posts',
    overrideAccess: true,
    data: postData(category, {
      title: `Post ${n}`,
      slug: `post-${n}`,
      _status: 'published',
      publishedAt: publishedAt(n),
      ...overrides,
    }),
  })
}

async function seed(count = 14) {
  const posts: Post[] = []
  for (let n = 1; n <= count; n++) posts.push(await publish(n))
  await payload.create({
    collection: 'posts',
    overrideAccess: true,
    data: postData(category, { title: 'Secret draft', slug: 'secret-draft' }),
  })
  return posts
}

describe('getPostList', () => {
  test('page 1 has a featured post plus 12 docs, page 2 has the last one, and drafts never appear', async () => {
    await seed()
    const one = await _getPostList({ page: 1 })
    expect(one.featured?.slug).toBe('post-1')
    expect(one.docs).toHaveLength(12)
    expect(one.docs.map((d) => d.slug)).not.toContain('post-1')
    expect(one.docs[0].slug).toBe('post-2')
    expect(one.totalPages).toBe(2)
    expect(one.totalDocs).toBe(14)
    const two = await _getPostList({ page: 2 })
    expect(two.featured).toBeNull()
    expect(two.docs.map((d) => d.slug)).toEqual(['post-14'])
    const all = [...one.docs, ...two.docs].map((d) => d.title)
    expect(all).not.toContain('Secret draft')
  })

  test('the newest featured post wins over a newer unfeatured one', async () => {
    await seed(5)
    await payload.update({
      collection: 'posts',
      id: await findId('post-3'),
      data: { featured: true },
      overrideAccess: true,
    })
    await payload.update({
      collection: 'posts',
      id: await findId('post-4'),
      data: { featured: true },
      overrideAccess: true,
    })
    const { featured, docs } = await _getPostList({ page: 1 })
    expect(featured?.slug).toBe('post-3')
    expect(docs.map((d) => d.slug)).toEqual(['post-1', 'post-2', 'post-4', 'post-5'])
  })

  test('a single published post is the lead, counted once', async () => {
    await seed(1)
    const list = await _getPostList({ page: 1 })
    expect(list.featured?.slug).toBe('post-1')
    expect(list.docs).toEqual([])
    expect(list.totalDocs).toBe(1)
    expect(list.totalPages).toBe(1)
  })

  test('with no featured post the newest leads', async () => {
    await seed(3)
    expect((await _getPostList({ page: 1 })).featured?.slug).toBe('post-1')
  })

  test('filters by category and by tag, with no featured post', async () => {
    const other = await makeCategory(payload, 'Other')
    const tag = await payload.create({ collection: 'tags', data: { name: 'VAT', slug: 'vat' }, overrideAccess: true })
    await publish(1)
    await publish(2, { category: other.id, tags: [tag.id] })
    await publish(3, { tags: [tag.id] })
    const byCategory = await _getPostList({ page: 1, category: 'other' })
    expect(byCategory.featured).toBeNull()
    expect(byCategory.docs.map((d) => d.slug)).toEqual(['post-2'])
    const byTag = await _getPostList({ page: 1, tag: 'vat' })
    expect(byTag.docs.map((d) => d.slug)).toEqual(['post-2', 'post-3'])
    expect(byTag.totalDocs).toBe(2)
  })

  test('q matches a tag name, a title and a category name', async () => {
    const tag = await payload.create({
      collection: 'tags',
      data: { name: 'Withholding', slug: 'withholding' },
      overrideAccess: true,
    })
    await publish(1)
    await publish(2, { tags: [tag.id] })
    await publish(3, { title: 'Filing deadlines' })
    expect((await _getPostList({ page: 1, q: 'withhold' })).docs.map((d) => d.slug)).toEqual(['post-2'])
    expect((await _getPostList({ page: 1, q: 'deadlines' })).docs.map((d) => d.slug)).toEqual(['post-3'])
    expect((await _getPostList({ page: 1, q: 'editorial' })).totalDocs).toBe(3)
  })

  test("q = '%' or '_' returns nothing, not everything", async () => {
    await seed(3)
    expect((await _getPostList({ page: 1, q: '%' })).totalDocs).toBe(0)
    expect((await _getPostList({ page: 1, q: '_' })).totalDocs).toBe(0)
    expect((await _getPostList({ page: 1, q: '\\' })).totalDocs).toBe(0)
  })

  test("'50%_off' matches literally, and quotes are safe", async () => {
    await publish(1, { title: 'Get 50%_off now' })
    await publish(2, { title: 'Get 50 percent off' })
    await publish(3, { title: 'It\'s a "quoted" title' })
    expect((await _getPostList({ page: 1, q: '50%_off' })).docs.map((d) => d.slug)).toEqual(['post-1'])
    expect((await _getPostList({ page: 1, q: `'; DROP TABLE posts; --` })).totalDocs).toBe(0)
    expect((await _getPostList({ page: 1, q: `It's a "quoted"` })).docs.map((d) => d.slug)).toEqual(['post-3'])
  })

  test('a post whose cover was deleted has cover: null; a live cover uses the card size', async () => {
    const media = await payload.create({
      collection: 'media',
      overrideAccess: true,
      data: { alt: 'A photo' },
      file: { data: png, mimetype: 'image/png', name: `q-${Date.now()}.png`, size: png.length },
    })
    await publish(1, { coverImage: media.id })
    await publish(2)
    const before = await _getPostList({ page: 1 })
    const cover = before.featured!.cover!
    expect(cover.url).toBe(media.sizes!.card!.url)
    expect(cover.alt).toBe('A photo')
    expect(cover.width).toBe(800)
    expect(cover.srcSet).toBe(`${media.sizes!.card!.url} 800w, ${media.sizes!.hero!.url} 1800w`)
    expect(before.docs[0].cover).toBeNull()

    await payload.delete({ collection: 'media', id: media.id, overrideAccess: true })
    const after = await _getPostList({ page: 1 })
    expect(after.featured!.cover).toBeNull()
  })
})

async function findId(slug: string) {
  const { docs } = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, overrideAccess: true })
  return docs[0].id
}

describe('getActiveCategories', () => {
  test('leaves out a category with only draft posts, and is ordered by order', async () => {
    const draftOnly = await makeCategory(payload, 'Drafts only')
    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: postData(draftOnly, { slug: 'only-draft' }),
    })
    const first = await payload.create({
      collection: 'categories',
      overrideAccess: true,
      data: { name: 'First', slug: 'first', icon: 'pen', theme: 'sky', order: 0 },
    })
    await publish(1)
    await publish(2, { category: first.id })
    const cats = await _getActiveCategories()
    expect(cats.map((c) => c.slug)).toEqual(['first', 'editorial'])
  })

  test('a live post with a pending draft that moves it elsewhere still counts for its live category', async () => {
    const other = await makeCategory(payload, 'Other')
    const post = await publish(1)
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { category: other.id },
      draft: true,
      overrideAccess: true,
    })
    expect((await _getActiveCategories()).map((c) => c.slug)).toEqual(['editorial'])
  })
})

describe('single post and tags', () => {
  test('getPostBySlug returns published posts only; the draft variant sees drafts', async () => {
    await seed(1)
    expect((await _getPostBySlug('post-1'))?.title).toBe('Post 1')
    expect(await _getPostBySlug('secret-draft')).toBeNull()
    expect((await _getPostBySlug('secret-draft', { draft: true }))?.title).toBe('Secret draft')
  })

  test('a pending draft edit of a live post is not public', async () => {
    const post = await publish(1)
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { title: 'Edited draft' },
      draft: true,
      overrideAccess: true,
    })
    expect((await _getPostBySlug('post-1'))?.title).toBe('Post 1')
    expect((await _getPostBySlug('post-1', { draft: true }))?.title).toBe('Edited draft')
  })

  test('getPreviewPost: editors see any draft, writers only their own, and others get the published version', async () => {
    unstable_cache.mockClear()
    const writer = await makeUser(payload, 'writer')
    const other = await makeUser(payload, 'writer')
    const editor = await makeUser(payload, 'editor')
    // A writer's unpublished post, and a live post of theirs with a pending draft edit.
    await payload.create({
      collection: 'posts',
      user: writer,
      overrideAccess: true,
      data: postData(category, { title: 'Unpublished', slug: 'unpublished' }),
    })
    // Writers can't publish: an editor publishes the writer's post.
    const live = await payload.create({
      collection: 'posts',
      user: writer,
      overrideAccess: true,
      data: postData(category, { title: 'Live', slug: 'live' }),
    })
    await payload.update({
      collection: 'posts',
      id: live.id,
      user: editor,
      overrideAccess: true,
      data: { _status: 'published' },
    })
    await payload.update({
      collection: 'posts',
      id: live.id,
      user: writer,
      overrideAccess: true,
      draft: true,
      data: { title: 'Live, edited' },
    })

    expect((await getPreviewPost('unpublished', writer))?.title).toBe('Unpublished')
    expect((await getPreviewPost('live', writer))?.title).toBe('Live, edited')
    expect((await getPreviewPost('unpublished', editor))?.title).toBe('Unpublished')
    expect((await getPreviewPost('live', editor))?.title).toBe('Live, edited')
    // Another writer: nothing for the unpublished post, the published version of the live one.
    expect(await getPreviewPost('unpublished', other)).toBeNull()
    expect((await getPreviewPost('live', other))?.title).toBe('Live')
    expect(await getPreviewPost('Bad Slug', editor)).toBeNull()
    // The preview read never goes through the cache.
    expect(unstable_cache).not.toHaveBeenCalled()
  })

  test('findPostByPreviousSlug returns the current slug', async () => {
    const post = await publish(1, { slug: 'old' })
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { slug: 'new', _status: 'published' },
      overrideAccess: true,
    })
    expect(await _findPostByPreviousSlug('old')).toBe('new')
    expect(await _findPostByPreviousSlug('missing')).toBeNull()
  })

  test('getTagBySlug', async () => {
    await payload.create({
      collection: 'tags',
      data: { name: 'Transfer Pricing', slug: 'transfer-pricing' },
      overrideAccess: true,
    })
    expect((await _getTagBySlug('transfer-pricing'))?.name).toBe('Transfer Pricing')
    expect(await _getTagBySlug('nope')).toBeNull()
  })
})

describe('getRelatedPosts', () => {
  test('excludes the post, takes same-category first, then tops up with the latest', async () => {
    const other = await makeCategory(payload, 'Other')
    await publish(1, { category: other.id })
    const current = await publish(2)
    await publish(3)
    await publish(4, { category: other.id })
    await publish(5, { category: other.id })
    const related = await _getRelatedPosts(current, 3)
    expect(related.map((p) => p.slug)).toEqual(['post-3', 'post-1', 'post-4'])
  })

  test('never exceeds n and never includes drafts', async () => {
    const current = await publish(1)
    await seed(0)
    await payload.create({ collection: 'posts', overrideAccess: true, data: postData(category, { slug: 'd1' }) })
    expect(await _getRelatedPosts(current, 3)).toEqual([])
  })
})

describe('sitemap and feed', () => {
  test('sitemap lists published posts only', async () => {
    await seed(3)
    const rows = await _getAllPublishedForSitemap()
    expect(rows.map((r) => r.slug).sort()).toEqual(['post-1', 'post-2', 'post-3'])
    expect(typeof rows[0].updatedAt).toBe('string')
  })

  test('feed is the latest n, newest first', async () => {
    await seed(5)
    expect((await _getLatestForFeed(3)).map((p) => p.slug)).toEqual(['post-1', 'post-2', 'post-3'])
  })
})

describe('public post data', () => {
  test('review notes are left out and authors are reduced to a name', async () => {
    const author = await makeUser(payload, 'editor')
    await publish(1, { reviewNotes: 'Private note', createdBy: author.id })
    const post = (await _getPostBySlug('post-1'))!
    expect(post).not.toHaveProperty('reviewNotes')
    const created = post.createdBy as unknown as Record<string, unknown>
    expect(created.name).toBeTruthy()
    expect(created).not.toHaveProperty('email')
    expect(created).not.toHaveProperty('role')
    expect(await _getPostBySlug('post-1', { draft: true })).not.toHaveProperty('reviewNotes')
  })
})

// The first key of every cached call so far: which kinds of entry the reads made.
const cacheKinds = () => unstable_cache.mock.calls.map((c) => (c[1] as string[])[0])
const cacheKeys = () => unstable_cache.mock.calls.flatMap((c) => c[1] as string[])

// A cache that keeps every entry and is never revalidated: the stalest the real one can be.
function neverRevalidatedCache() {
  const store = new Map<string, unknown>()
  return (fn: unknown, keys?: string[]) => async () => {
    const key = JSON.stringify(keys)
    if (!store.has(key)) store.set(key, await (fn as () => Promise<unknown>)())
    return store.get(key)
  }
}

describe('cache bounds', () => {
  beforeEach(() => unstable_cache.mockClear())
  afterEach(() => unstable_cache.mockImplementation((fn: unknown) => fn))

  test('a search is never cached; a plain list, a known category and a published slug are', async () => {
    await seed(2)
    await getPostList({ page: 1, q: 'post' })
    expect(unstable_cache).not.toHaveBeenCalled()
    await getPostList({ page: 1 })
    expect(cacheKinds()).toEqual(['post-list'])
    await getPostList({ page: 1, category: 'editorial' })
    expect(cacheKinds().filter((k) => k === 'post-list')).toHaveLength(2)
    await getPostBySlug('post-1')
    expect(cacheKinds()).toContain('post-by-slug')
  })

  test('far pages, odd filters and unknown filters are not cached', async () => {
    await seed(1)
    await getPostList({ page: 1001 })
    await getPostList({ page: 1, category: 'Not A Slug!' })
    await getPostList({ page: 1, tag: 'x'.repeat(200) })
    await getPostList({ page: 1, category: 'no-such-category' })
    await getPostList({ page: 1, tag: 'no-such-tag' })
    expect(cacheKinds()).not.toContain('post-list')
  })

  test('an unknown slug, category or tag finds nothing and adds no cache entry of its own', async () => {
    await seed(1)
    expect(await getPostBySlug('no-such-post')).toBeNull()
    expect(await findPostByPreviousSlug('no-such-post')).toBeNull()
    expect(await getActiveCategoryBySlug('no-such-category')).toBeNull()
    expect(await getTagBySlug('no-such-tag')).toBeNull()
    // Only the bounded lists they are checked against: the published slugs, the active categories, the tags.
    expect(new Set(cacheKinds())).toEqual(new Set(['sitemap-posts', 'active-categories', 'all-tags']))
    expect(cacheKeys().join(' ')).not.toMatch(/no-such/)
  })

  test('a category with no published post is not a filter; a tag with none still is', async () => {
    await seed(1)
    await makeCategory(payload, 'Empty')
    await payload.create({ collection: 'tags', data: { name: 'Quiet', slug: 'quiet' }, overrideAccess: true })
    expect((await getActiveCategoryBySlug('editorial'))?.slug).toBe('editorial')
    expect(await getActiveCategoryBySlug('empty')).toBeNull()
    expect((await getTagBySlug('quiet'))?.name).toBe('Quiet')
  })

  test('a slug that cannot exist returns null without touching the cache', async () => {
    for (const bad of ['', 'Has Caps', 'a/b', '..', 'x'.repeat(121), "'; drop"]) {
      expect(await getPostBySlug(bad)).toBeNull()
      expect(await findPostByPreviousSlug(bad)).toBeNull()
      expect(await getTagBySlug(bad)).toBeNull()
      expect(await getActiveCategoryBySlug(bad)).toBeNull()
    }
    expect(unstable_cache).not.toHaveBeenCalled()
  })

  test('a post, tag or category published after a miss resolves on the next read, even from stale lists', async () => {
    unstable_cache.mockImplementation(neverRevalidatedCache())
    await seed(1)
    expect(await getPostBySlug('later')).toBeNull()
    expect(await getTagBySlug('new-tag')).toBeNull()
    expect(await getActiveCategoryBySlug('other')).toBeNull()

    const tag = await payload.create({
      collection: 'tags',
      data: { name: 'New tag', slug: 'new-tag' },
      overrideAccess: true,
    })
    const other = await makeCategory(payload, 'Other')
    await publish(2, { slug: 'later', title: 'Later', category: other.id, tags: [tag.id] })

    expect((await getPostBySlug('later'))?.title).toBe('Later')
    expect((await getTagBySlug('new-tag'))?.name).toBe('New tag')
    expect((await getActiveCategoryBySlug('other'))?.name).toBe('Other')
  })

  test('a post with a 150-character title publishes and resolves publicly and in preview', async () => {
    const editor = await makeUser(payload, 'editor')
    const title = 'Nigeria e-invoicing mandate what large taxpayers must do before the deadline '.repeat(2).trim()
    expect(title.length).toBeGreaterThanOrEqual(150)
    const post = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      user: editor,
      data: postData(category, { title, _status: 'published' }),
    })
    expect(post.slug.length).toBeLessThanOrEqual(120)
    expect((await getPostBySlug(post.slug))?.id).toBe(post.id)
    expect((await getPreviewPost(post.slug, editor))?.id).toBe(post.id)
  })
})
