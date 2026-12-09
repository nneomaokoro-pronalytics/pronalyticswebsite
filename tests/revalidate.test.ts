import type { Payload } from 'payload'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import type { Category, Post, User } from '@/payload-types'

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

  test('an unpublish revalidates', async () => {
    const post = await create()
    await update(post, { _status: 'published' })
    revalidateTag.mockClear()
    await update(post, { _status: 'draft' })
    expect(tags()).toEqual(['post:live', 'posts'])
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
