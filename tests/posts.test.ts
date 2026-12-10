import type { Payload } from 'payload'
import { beforeEach, describe, expect, test } from 'vitest'

import type { Category, Post, User } from '@/payload-types'

import { getTestPayload, makeCategory, makeUser, postData, resetDb, richText } from './helpers'

let payload: Payload
let category: Category
let editor: User

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  category = await makeCategory(payload)
  editor = await makeUser(payload, 'editor')
})

const create = (overrides: Record<string, unknown> = {}) =>
  payload.create({ collection: 'posts', overrideAccess: false, user: editor, data: postData(category, overrides) })

const update = (post: Post, data: Record<string, unknown>) =>
  payload.update({ collection: 'posts', id: post.id, overrideAccess: false, user: editor, data })

describe('publishing', () => {
  test('publishedAt is set on first publish and kept on later ones', async () => {
    const post = await create({ reviewStatus: 'in_review' })
    expect(post.publishedAt ?? null).toBeNull()
    const first = await update(post, { _status: 'published' })
    expect(first.publishedAt).toBeTruthy()
    expect(first.reviewStatus).toBe('draft')

    await new Promise((r) => setTimeout(r, 20))
    const second = await update(post, { _status: 'published', title: 'Again' })
    expect(second.publishedAt).toBe(first.publishedAt)
  })
})

describe('readingTime', () => {
  test('a body of 450 words reads in 3 minutes', async () => {
    const post = await create({ body: richText(Array(450).fill('word').join(' ')) })
    expect(post.readingTime).toBe(3)
  })
})

describe('slugs', () => {
  test("renaming a published post's slug records the old one, and renaming back swaps them", async () => {
    const post = await create({ slug: 'a' })
    await update(post, { _status: 'published' })
    const renamed = await update(post, { slug: 'b' })
    expect(renamed.slug).toBe('b')
    expect(renamed.previousSlugs).toEqual(['a'])
    const back = await update(post, { slug: 'a' })
    expect(back.slug).toBe('a')
    expect(back.previousSlugs).toEqual(['b'])
  })

  test("a writer's draft rename of a live post is recorded when an editor publishes it", async () => {
    const writer = await makeUser(payload, 'writer')
    const post = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      user: writer,
      data: postData(category, { slug: 'a' }),
    })
    await update(post, { _status: 'published' })
    await payload.update({ collection: 'posts', id: post.id, overrideAccess: false, user: writer, data: { slug: 'b' } })
    const live = await payload.findByID({ collection: 'posts', id: post.id, depth: 0 })
    expect(live.slug).toBe('a')

    const published = await update(post, { _status: 'published' })
    expect(published.slug).toBe('b')
    expect(published.previousSlugs).toEqual(['a'])
  })

  test('a slug renamed in a draft while unpublished is recorded when the post is republished', async () => {
    const post = await create({ slug: 'a' })
    await update(post, { _status: 'published' })
    await update(post, { _status: 'draft' })
    // An admin autosave: a draft save, so only the version changes and the main row still says `a`.
    await payload.update({ collection: 'posts', id: post.id, user: editor, draft: true, data: { slug: 'b' } })
    const republished = await update(post, { _status: 'published' })
    expect(republished.slug).toBe('b')
    expect(republished.previousSlugs).toEqual(['a'])
  })

  test('a slug renamed with a direct save while unpublished is recorded', async () => {
    const post = await create({ slug: 'a' })
    await update(post, { _status: 'published' })
    await update(post, { _status: 'draft' })
    // Not a draft save: the main row's slug changes to `b` while the post is offline.
    const renamed = await update(post, { slug: 'b' })
    expect(renamed.previousSlugs).toEqual(['a'])
    const republished = await update(post, { _status: 'published' })
    expect(republished.slug).toBe('b')
    expect(republished.previousSlugs).toEqual(['a'])
  })

  test('draft autosaves of a live post do not pile up intermediate slugs', async () => {
    const post = await create({ slug: 'a' })
    await update(post, { _status: 'published' })
    for (const slug of ['n', 'ne', 'new']) {
      await payload.update({ collection: 'posts', id: post.id, user: editor, draft: true, data: { slug } })
    }
    const published = await update(post, { _status: 'published' })
    expect(published.slug).toBe('new')
    expect(published.previousSlugs).toEqual(['a'])
  })

  test('renaming a never-published post records nothing', async () => {
    const post = await create({ slug: 'a' })
    const renamed = await update(post, { slug: 'b' })
    expect(renamed.previousSlugs ?? []).toEqual([])
  })

  test('an edit that does not send the slug keeps it', async () => {
    const post = await create({ title: 'First title' })
    const updated = await update(post, { title: 'Second title' })
    expect(updated.slug).toBe('first-title')
  })

  test('two posts titled "Same" get same and same-2, and a third gets same-3', async () => {
    const a = await create({ title: 'Same' })
    const b = await create({ title: 'Same' })
    const c = await create({ title: 'Same' })
    expect([a.slug, b.slug, c.slug]).toEqual(['same', 'same-2', 'same-3'])
  })

  test("a generated slug skips another post's previous slugs", async () => {
    const post = await create({ slug: 'same' })
    await update(post, { _status: 'published' })
    await update(post, { slug: 'renamed' })
    const next = await create({ title: 'Same' })
    expect(next.slug).toBe('same-2')
  })

  test("a typed slug clashing with another post's previous slug rejects", async () => {
    const post = await create({ slug: 'old' })
    await update(post, { _status: 'published' })
    await update(post, { slug: 'new' })
    await expect(create({ slug: 'old' })).rejects.toThrow(/slug/i)
  })

  test("a typed slug clashing with another post's slug rejects", async () => {
    await create({ slug: 'taken' })
    await expect(create({ slug: 'taken' })).rejects.toThrow(/slug/i)
  })

  test('a 150-character title gets a slug of at most 120 characters, cut at a hyphen, and -2 stays within it', async () => {
    const title = 'Nigeria e-invoicing mandate what large taxpayers must do before the deadline '.repeat(2).trim()
    expect(title.length).toBeGreaterThanOrEqual(150)
    const a = await create({ title })
    const b = await create({ title })
    expect(a.slug.length).toBeLessThanOrEqual(120)
    expect(a.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(
      title
        .toLowerCase()
        .replace(/ /g, '-')
        .startsWith(a.slug + '-'),
    ).toBe(true)
    expect(b.slug.length).toBeLessThanOrEqual(120)
    expect(b.slug).toMatch(/-2$/)
  })

  test('a typed slug over 120 characters is refused with a clear message, not shortened', async () => {
    await expect(create({ slug: 'a'.repeat(121) })).rejects.toMatchObject({
      data: { errors: [expect.objectContaining({ path: 'slug', message: expect.stringMatching(/at most 120/) })] },
    })
    expect((await create({ slug: 'a'.repeat(120) })).slug).toBe('a'.repeat(120))
  })
})

describe('validation', () => {
  test('an excerpt of 241 characters rejects', async () => {
    await expect(create({ excerpt: 'x'.repeat(241) })).rejects.toThrow()
    await create({ excerpt: 'x'.repeat(240) })
  })

  test('creating without a category rejects', async () => {
    await expect(create({ category: undefined })).rejects.toThrow()
  })
})

describe('authors', () => {
  test('createdBy and updatedBy are set from the user', async () => {
    const writer = await makeUser(payload, 'writer')
    const post = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      user: writer,
      data: postData(category),
    })
    const created = await payload.findByID({ collection: 'posts', id: post.id, depth: 0, draft: true })
    expect(created.createdBy).toBe(writer.id)
    expect(created.updatedBy).toBe(writer.id)

    await update(post, { title: 'Edited by the editor' })
    const edited = await payload.findByID({ collection: 'posts', id: post.id, depth: 0, draft: true })
    expect(edited.createdBy).toBe(writer.id)
    expect(edited.updatedBy).toBe(editor.id)
  })
})

describe('duplicating a post', () => {
  const duplicate = (post: Post) =>
    payload.duplicate({ collection: 'posts', id: post.id, overrideAccess: false, user: editor, draft: true })

  test('a copy of a published, featured post is a fresh draft: no date, not featured, a free slug', async () => {
    const post = await create({ title: 'NRS deadlines', featured: true })
    const live = await update(post, { _status: 'published' })
    expect(live.publishedAt).toBeTruthy()

    const copy = await duplicate(post)
    expect(copy.id).not.toBe(post.id)
    expect(copy.slug).toBe('nrs-deadlines-2')
    expect(copy.publishedAt ?? null).toBeNull()
    expect(copy.featured).toBe(false)
    expect(copy._status).toBe('draft')
    expect(copy.reviewStatus).toBe('draft')
    expect(copy.previousSlugs ?? []).toEqual([])

    // Published later, the copy is dated then, not on the original's date.
    await new Promise((r) => setTimeout(r, 20))
    const copyLive = await update(copy, { _status: 'published' })
    expect(copyLive.publishedAt).toBeTruthy()
    expect(new Date(copyLive.publishedAt!).getTime()).toBeGreaterThan(new Date(live.publishedAt!).getTime())
  })

  test('the same post can be duplicated again: each copy gets the next free slug', async () => {
    const post = await create({ title: 'NRS deadlines' })
    expect((await duplicate(post)).slug).toBe('nrs-deadlines-2')
    expect((await duplicate(post)).slug).toBe('nrs-deadlines-3')
  })

  test('a copy of a post with a renamed slug does not inherit the old slugs', async () => {
    const post = await create({ title: 'NRS deadlines', slug: 'a' })
    await update(post, { _status: 'published' })
    await update(post, { slug: 'b' })
    const copy = await duplicate(post)
    expect(copy.slug).toBe('nrs-deadlines')
    expect(copy.previousSlugs ?? []).toEqual([])
  })
})
