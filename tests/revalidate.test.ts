import type { Payload } from 'payload'
import sharp from 'sharp'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import type { Category, Post, User } from '@/payload-types'

import { safeRevalidate } from '@/cms/revalidate'

import { getTestPayload, makeCategory, makeUser, postData, resetDb } from './helpers'

const { revalidateTag, revalidatePath } = vi.hoisted(() => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag, revalidatePath, unstable_cache: (fn: unknown) => fn }))

let payload: Payload
let category: Category
let editor: User

const tags = () => revalidateTag.mock.calls.map((c) => c[0] as string).sort()
const paths = () => revalidatePath.mock.calls.map((c) => c[0] as string).sort()

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  category = await makeCategory(payload)
  editor = await makeUser(payload, 'editor')
  revalidateTag.mockClear()
  revalidatePath.mockClear()
})

const create = (data: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'posts',
    overrideAccess: false,
    user: editor,
    data: postData(category, { slug: 'live', ...data }),
  })
const update = (post: Post, data: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
  payload.update({ collection: 'posts', id: post.id, overrideAccess: false, user: editor, data, ...extra })

describe('post revalidation', () => {
  test('a draft create does nothing', async () => {
    await create()
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  test('a publish revalidates the post, the list, the sitemap and the feed', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    expect(tags()).toEqual(['post:live', 'posts'])
    expect(revalidateTag).toHaveBeenCalledWith('posts', 'max')
    expect(paths()).toEqual(['/blog', '/blog/live', '/blog/rss.xml', '/sitemap.xml'])
  })

  test('a draft save or autosave of a live post does nothing', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    revalidateTag.mockClear()
    revalidatePath.mockClear()
    await update(post, { title: 'Edited' }, { draft: true })
    await update(post, { title: 'Edited again' }, { draft: true, autosave: true })
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  test('a writer saving their live post does nothing', async () => {
    const writer = await makeUser(payload, 'writer')
    const post = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      user: writer,
      data: postData(category, { slug: 'live' }),
    })
    await update(post, { _status: 'published' })
    revalidateTag.mockClear()
    revalidatePath.mockClear()
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      data: { title: 'Writer edit' },
    })
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  test('an unpublish revalidates, and expires at once', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    revalidateTag.mockClear()
    await update(post, { _status: 'draft' })
    expect(tags()).toEqual(['post:live', 'posts'])
    expect(revalidateTag).toHaveBeenCalledWith('posts', { expire: 0 })
    expect(revalidateTag).toHaveBeenCalledWith('post:live', { expire: 0 })
  })

  test('a publish serves stale while it rebuilds (max)', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    for (const call of revalidateTag.mock.calls) expect(call[1]).toBe('max')
  })

  test("the admin's bulk Publish (draft=true with _status published) revalidates", async () => {
    const post = await create()
    await payload.update({
      collection: 'posts',
      where: { id: { equals: post.id } },
      data: { _status: 'published' },
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(revalidateTag).toHaveBeenCalledWith('posts', 'max')
  })

  test('a draft flag from an earlier save does not stick to a later delete', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    await update(post, { title: 'Pending' }, { draft: true })
    revalidateTag.mockClear()
    await payload.delete({ collection: 'posts', id: post.id, overrideAccess: true })
    expect(revalidateTag).toHaveBeenCalled()
  })

  test('a slug change on publish revalidates the old and the new slug', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    revalidateTag.mockClear()
    revalidatePath.mockClear()
    await update(post, { _status: 'published', slug: 'renamed' })
    expect(tags()).toEqual(['post:live', 'post:renamed', 'posts'])
    expect(paths()).toContain('/blog/live')
    expect(paths()).toContain('/blog/renamed')
  })

  test('deleting a published post revalidates, deleting a draft does not', async () => {
    const draft = await create({ slug: 'd' })
    await payload.delete({ collection: 'posts', id: draft.id, overrideAccess: true })
    expect(revalidateTag).not.toHaveBeenCalled()
    const live = await create()
    await update(live, { _status: 'published' })
    revalidateTag.mockClear()
    await payload.delete({ collection: 'posts', id: live.id, overrideAccess: true })
    expect(tags()).toEqual(['post:live', 'posts'])
    expect(revalidateTag).toHaveBeenCalledWith('posts', { expire: 0 })
  })

  test('context.disableRevalidate skips everything', async () => {
    const post = await create()
    await update(post, { _status: 'published' }, { context: { disableRevalidate: true } })
    expect(revalidateTag).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  test('a failure outside a request scope does not break the save', async () => {
    revalidateTag.mockImplementation(() => {
      throw new Error('Invariant: static generation store missing in revalidateTag')
    })
    try {
      const post = await create()
      const published = await update(post, { _status: 'published' })
      expect(published._status).toBe('published')
    } finally {
      revalidateTag.mockReset()
    }
  })
})

describe('media revalidation', () => {
  test('editing or deleting an image revalidates the posts that show it', async () => {
    const png = await sharp({ create: { width: 100, height: 100, channels: 3, background: '#335577' } })
      .png()
      .toBuffer()
    const media = await payload.create({
      collection: 'media',
      overrideAccess: true,
      data: { alt: 'Before' },
      file: { data: png, mimetype: 'image/png', name: `r-${Date.now()}.png`, size: png.length },
    })
    expect(revalidateTag).toHaveBeenCalledWith('posts', 'max')
    revalidateTag.mockClear()
    revalidatePath.mockClear()
    await payload.update({ collection: 'media', id: media.id, data: { alt: 'After' }, overrideAccess: true })
    expect(tags()).toEqual(['posts'])
    expect(paths()).toEqual(['/blog'])
    revalidateTag.mockClear()
    await payload.delete({ collection: 'media', id: media.id, overrideAccess: true })
    expect(tags()).toEqual(['posts'])
    revalidateTag.mockClear()
    const quiet = await payload.create({
      collection: 'media',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: { alt: 'Quiet' },
      file: { data: png, mimetype: 'image/png', name: `q-${Date.now()}.png`, size: png.length },
    })
    expect(revalidateTag).not.toHaveBeenCalled()
    await payload.delete({ collection: 'media', id: quiet.id, overrideAccess: true })
  })
})

describe('taxonomy revalidation', () => {
  test('changing a category or tag revalidates the blog', async () => {
    await payload.update({
      collection: 'categories',
      id: category.id,
      data: { description: 'new' },
      overrideAccess: true,
    })
    expect(tags()).toEqual(['categories', 'posts', 'tags'])
    expect(paths()).toEqual(['/blog'])
    revalidateTag.mockClear()
    await payload.create({ collection: 'tags', data: { name: 'VAT', slug: 'vat' }, overrideAccess: true })
    expect(tags()).toEqual(['categories', 'posts', 'tags'])
  })
})

describe('safeRevalidate', () => {
  const fakeReq = () => {
    const logger = { debug: vi.fn(), error: vi.fn() }
    return { req: { context: {}, payload: { logger } } as unknown as Parameters<typeof safeRevalidate>[0], logger }
  }

  test('outside a request scope it logs at debug only', () => {
    const { req, logger } = fakeReq()
    safeRevalidate(req, () => {
      throw new Error('Invariant: static generation store missing in revalidateTag posts')
    })
    expect(logger.debug).toHaveBeenCalledTimes(1)
    expect(logger.error).not.toHaveBeenCalled()
  })

  test('any other failure is logged as an error', () => {
    const { req, logger } = fakeReq()
    safeRevalidate(req, () => {
      throw new Error('ENOSPC: no space left on device')
    })
    expect(logger.error).toHaveBeenCalledTimes(1)
    expect(logger.debug).not.toHaveBeenCalled()
  })

  test('does nothing when revalidation is disabled', () => {
    const { req, logger } = fakeReq()
    const fn = vi.fn()
    safeRevalidate({ ...req, context: { disableRevalidate: true } }, fn)
    expect(fn).not.toHaveBeenCalled()
    expect(logger.error).not.toHaveBeenCalled()
  })
})
