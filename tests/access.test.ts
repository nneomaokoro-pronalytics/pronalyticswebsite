import { schedulePublishHandler } from '@payloadcms/ui/utilities/schedulePublishHandler'
import { createLocalReq, docAccessOperation, restoreVersionOperation, type Payload } from 'payload'
import { beforeEach, describe, expect, test } from 'vitest'

import type { Category, Post, User } from '@/payload-types'

import { getTestPayload, makeCategory, makeUser, postData, resetDb } from './helpers'

let payload: Payload
let category: Category
let writer: User
let other: User
let editor: User

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  category = await makeCategory(payload)
  writer = await makeUser(payload, 'writer')
  other = await makeUser(payload, 'writer')
  editor = await makeUser(payload, 'editor')
})

const create = (user: User | null, overrides: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'posts',
    overrideAccess: false,
    user: user ?? undefined,
    data: postData(category, overrides),
  })

const publish = (post: Post) =>
  payload.update({
    collection: 'posts',
    id: post.id,
    overrideAccess: false,
    user: editor,
    data: { _status: 'published' },
  })

// The row the public site reads: the main table, not the latest draft.
const live = (post: Post) => payload.findByID({ collection: 'posts', id: post.id, overrideAccess: true, depth: 0 })
const latest = (post: Post) =>
  payload.findByID({ collection: 'posts', id: post.id, overrideAccess: true, depth: 0, draft: true })

describe('writers', () => {
  test('a writer creates a draft', async () => {
    const post = await create(writer)
    expect(post._status).toBe('draft')
    expect(typeof post.createdBy === 'object' ? post.createdBy?.id : post.createdBy).toBe(writer.id)
  })

  test('a writer edits their own draft', async () => {
    const post = await create(writer)
    const updated = await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      data: { title: 'Edited' },
    })
    expect(updated.title).toBe('Edited')
    expect((await latest(post)).title).toBe('Edited')
  })

  test("a writer cannot update another writer's post", async () => {
    const post = await create(other)
    await expect(
      payload.update({ collection: 'posts', id: post.id, overrideAccess: false, user: writer, data: { title: 'X' } }),
    ).rejects.toThrow()
    expect((await latest(post)).title).toBe('A post')
  })

  test('a writer cannot create a published post', async () => {
    await expect(create(writer, { _status: 'published' })).rejects.toThrow()
    expect((await payload.count({ collection: 'posts' })).totalDocs).toBe(0)
  })

  test('a writer cannot publish with update, with or without the draft flag', async () => {
    const post = await create(writer)
    for (const draft of [undefined, false, true]) {
      await expect(
        payload.update({
          collection: 'posts',
          id: post.id,
          overrideAccess: false,
          user: writer,
          draft,
          data: { _status: 'published' },
        }),
      ).rejects.toThrow()
    }
    expect((await live(post))._status).toBe('draft')
  })

  // REST's `POST /api/posts/:id/duplicate?draft=false` is this call. Payload fills the copy's _status from the
  // published source before guardPublish runs, so the copy would go live; guardPublish refuses it.
  test('a writer duplicating a published post with draft: false is refused, and no copy goes live', async () => {
    const post = await create(writer, { title: 'Source' })
    await publish(post)
    await expect(
      payload.duplicate({ collection: 'posts', id: post.id, overrideAccess: false, user: writer, draft: false }),
    ).rejects.toThrow(/not allowed/)
    const posts = await payload.find({ collection: 'posts', overrideAccess: true, draft: true, depth: 0 })
    expect(posts.totalDocs).toBe(1)
  })

  // The admin's Duplicate (REST's default) passes draft: true.
  test('a writer duplicating a published post as a draft gets an unpublished copy', async () => {
    const post = await create(writer, { title: 'Source' })
    await publish(post)
    const copy = await payload.duplicate({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      draft: true,
    })
    expect(copy.id).not.toBe(post.id)
    expect((await latest(copy))._status).toBe('draft')
    expect((await live(copy))._status).not.toBe('published')
  })

  test('a writer cannot publish with a bulk update', async () => {
    const post = await create(writer)
    await expect(
      payload.update({
        collection: 'posts',
        where: { id: { exists: true } },
        overrideAccess: false,
        user: writer,
        data: { _status: 'published' },
      }),
    ).rejects.toThrow()
    expect((await live(post))._status).toBe('draft')
  })

  test("a writer's edit to a published post saves as a draft and leaves the live post alone", async () => {
    const post = await publish(await create(writer))
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      data: { title: 'Pending edit' },
    })
    expect((await live(post)).title).toBe('A post')
    expect((await live(post))._status).toBe('published')
    expect((await latest(post)).title).toBe('Pending edit')

    // Nor can a writer unpublish it.
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      draft: false,
      data: { _status: 'draft' },
    })
    expect((await live(post))._status).toBe('published')
  })

  test('a writer can restore a version only as a draft', async () => {
    const post = await publish(await create(writer))
    const { docs } = await payload.findVersions({ collection: 'posts', where: { parent: { equals: post.id } } })
    const published = docs.find((v) => v.version._status === 'published')!
    // Unpublished by an editor, so restoring the published version without the draft flag would republish it.
    await payload.update({ collection: 'posts', id: post.id, user: editor, data: { _status: 'draft' } })
    await expect(
      payload.restoreVersion({ collection: 'posts', id: published.id, overrideAccess: false, user: writer }),
    ).rejects.toThrow()
    expect((await live(post))._status).toBe('draft')

    // The Local API has no draft restore, so call the operation the REST endpoint uses (`?draft=true`).
    const restored = await restoreVersionOperation({
      id: published.id,
      collection: payload.collections.posts,
      draft: true,
      overrideAccess: false,
      req: await createLocalReq({ user: writer }, payload),
    })
    expect(restored._status).toBe('draft')
    expect((await live(post))._status).toBe('draft')
  })

  test("a writer's unpublishAllLocales flag can't overwrite the published version in history", async () => {
    const post = await publish(await create(writer))
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      unpublishAllLocales: true,
      data: { title: 'Writer draft' },
    })
    const { docs } = await payload.findVersions({
      collection: 'posts',
      where: { parent: { equals: post.id } },
      depth: 0,
      limit: 0,
    })
    expect(docs.some((v) => v.version._status === 'published' && v.version.title === 'A post')).toBe(true)
    expect(docs.some((v) => v.version.title === 'Writer draft')).toBe(true)
    expect((await live(post))._status).toBe('published')
  })

  test("a writer's bulk update and delete with a broad where leave other writers' posts alone", async () => {
    const mine = await create(writer, { title: 'Mine' })
    const theirs = await create(other, { title: 'Theirs' })
    await payload.update({
      collection: 'posts',
      where: { id: { exists: true } },
      overrideAccess: false,
      user: writer,
      data: { title: 'Changed' },
    })
    expect((await latest(mine)).title).toBe('Changed')
    expect((await latest(theirs)).title).toBe('Theirs')

    await payload.delete({ collection: 'posts', where: { id: { exists: true } }, overrideAccess: false, user: writer })
    const left = await payload.find({ collection: 'posts', overrideAccess: true })
    expect(left.docs.map((p) => p.id)).toEqual([theirs.id])
  })

  test('a writer cannot delete a post that was published once', async () => {
    const post = await create(writer)
    await publish(post)
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: editor,
      data: { _status: 'draft' },
    })
    await expect(
      payload.delete({ collection: 'posts', id: post.id, overrideAccess: false, user: writer }),
    ).rejects.toThrow()
    expect((await payload.count({ collection: 'posts' })).totalDocs).toBe(1)
  })

  test('a writer can delete their own never-published draft', async () => {
    const post = await create(writer)
    await payload.delete({ collection: 'posts', id: post.id, overrideAccess: false, user: writer })
    expect((await payload.count({ collection: 'posts' })).totalDocs).toBe(0)
  })

  test('a writer setting reviewNotes, featured, publishedAt or createdBy has no effect', async () => {
    const post = await create(writer, {
      reviewNotes: 'Looks great',
      featured: true,
      publishedAt: '2020-01-01T00:00:00.000Z',
      createdBy: other.id,
    })
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: writer,
      data: {
        reviewNotes: 'Still great',
        featured: true,
        publishedAt: '2020-01-01T00:00:00.000Z',
        createdBy: other.id,
        updatedBy: other.id,
        previousSlugs: ['taken'],
        readingTime: 99,
      },
    })
    const stored = await latest(post)
    expect(stored.reviewNotes ?? null).toBeNull()
    expect(stored.featured).toBeFalsy()
    expect(stored.publishedAt ?? null).toBeNull()
    expect(stored.createdBy).toBe(writer.id)
    expect(stored.updatedBy).toBe(writer.id)
    expect(stored.previousSlugs ?? []).toEqual([])
    expect(stored.readingTime).toBe(1)
  })
})

describe('editors', () => {
  test('an editor publishes and unpublishes', async () => {
    const post = await create(writer)
    expect((await publish(post))._status).toBe('published')
    const unpublished = await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: editor,
      data: { _status: 'draft' },
    })
    expect(unpublished._status).toBe('draft')
    expect((await live(post))._status).toBe('draft')
  })

  test('an editor deletes a published post', async () => {
    const post = await publish(await create(writer))
    await payload.delete({ collection: 'posts', id: post.id, overrideAccess: false, user: editor })
    expect((await payload.count({ collection: 'posts' })).totalDocs).toBe(0)
  })

  test('an editor sets reviewNotes and featured', async () => {
    const post = await create(writer)
    const updated = await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: editor,
      data: { reviewNotes: 'Shorten the intro', featured: true },
    })
    expect(updated.reviewNotes).toBe('Shorten the intro')
    expect(updated.featured).toBe(true)
  })
})

describe('reading', () => {
  test('anonymous users see only published posts, without internal fields', async () => {
    const published = await publish(await create(writer, { title: 'Live' }))
    await create(writer, { title: 'Draft' })
    await create(other, { title: 'Other draft' })
    const res = await payload.find({ collection: 'posts', overrideAccess: false, depth: 0 })
    expect(res.docs.map((p) => p.id)).toEqual([published.id])
    expect(res.docs[0].createdBy).toBeUndefined()
    expect(res.docs[0].updatedBy).toBeUndefined()
    expect(res.docs[0].reviewNotes).toBeUndefined()

    const drafts = await payload.find({ collection: 'posts', overrideAccess: false, draft: true, depth: 0 })
    expect(drafts.docs.map((p) => p.id)).toEqual([published.id])
    await expect(payload.findVersions({ collection: 'posts', overrideAccess: false })).rejects.toThrow()
  })

  test("a writer sees their own drafts and published posts, not another writer's drafts", async () => {
    const mine = await create(writer, { title: 'Mine' })
    const theirsLive = await publish(await create(other, { title: 'Theirs live' }))
    const theirsDraft = await create(other, { title: 'Theirs draft' })
    for (const draft of [false, true]) {
      const res = await payload.find({ collection: 'posts', overrideAccess: false, user: writer, draft, depth: 0 })
      const ids = res.docs.map((p) => p.id)
      expect(ids).toContain(mine.id)
      expect(ids).toContain(theirsLive.id)
      expect(ids).not.toContain(theirsDraft.id)
    }
    await expect(
      payload.findByID({ collection: 'posts', id: theirsDraft.id, overrideAccess: false, user: writer }),
    ).rejects.toThrow()
    const versions = await payload.findVersions({ collection: 'posts', overrideAccess: false, user: writer, depth: 0 })
    expect(versions.docs.map((v) => v.parent)).toContain(mine.id)
    expect(versions.docs.map((v) => v.parent)).not.toContain(theirsDraft.id)
  })

  test("review notes are visible to the post's writer and editors only", async () => {
    const post = await create(other)
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: false,
      user: editor,
      data: { reviewNotes: 'Cite the circular', _status: 'published' },
    })
    const read = (user: User) =>
      payload.findByID({ collection: 'posts', id: post.id, overrideAccess: false, user, depth: 0 })
    expect((await read(other)).reviewNotes).toBe('Cite the circular')
    expect((await read(editor)).reviewNotes).toBe('Cite the circular')
    expect((await read(writer)).reviewNotes).toBeUndefined()
  })

  test('an editor sees every post', async () => {
    await create(writer)
    await create(other)
    const res = await payload.find({ collection: 'posts', overrideAccess: false, user: editor })
    expect(res.totalDocs).toBe(2)
  })
})

describe('publish permission (what the admin and the schedule handler check)', () => {
  const asUser = (user: User) => createLocalReq({ user: { ...user, collection: 'users' } as never }, payload)
  const canPublish = async (user: User, post: Post) =>
    (
      await docAccessOperation({
        id: post.id,
        collection: payload.collections.posts,
        data: { _status: 'published' },
        req: await asUser(user),
      })
    ).update
  const canSave = async (user: User, post: Post) =>
    (
      await docAccessOperation({
        id: post.id,
        collection: payload.collections.posts,
        data: { _status: 'draft' },
        req: await asUser(user),
      })
    ).update
  const schedule = async (user: User, post: Post, extra: Record<string, unknown> = {}) =>
    schedulePublishHandler({
      type: 'publish',
      date: new Date(Date.now() + 60 * 60 * 1000),
      doc: { relationTo: 'posts', value: post.id },
      req: await asUser(user),
      ...extra,
    } as never)
  const jobs = async () => (await payload.count({ collection: 'payload-jobs', overrideAccess: true })).totalDocs

  test('a writer has save but not publish permission on their own post; an editor has both', async () => {
    const post = await create(writer)
    expect(await canSave(writer, post)).toBeTruthy()
    expect(await canPublish(writer, post)).toBeFalsy()
    expect(await canPublish(editor, post)).toBeTruthy()
  })

  test('a writer cannot schedule a publish of their own post', async () => {
    const post = await create(writer)
    await expect(schedule(writer, post)).rejects.toThrow()
    await expect(schedule(writer, post, { type: 'unpublish' })).rejects.toThrow()
    expect(await jobs()).toBe(0)
  })

  test("a writer cannot cancel an editor's scheduled publish of their post", async () => {
    const post = await create(writer)
    const res = await schedule(editor, post)
    expect(res).not.toHaveProperty('error')
    expect(await jobs()).toBe(1)
    const { docs } = await payload.find({ collection: 'payload-jobs', overrideAccess: true })
    await expect(schedule(writer, post, { deleteID: docs[0].id })).rejects.toThrow()
    expect(await jobs()).toBe(1)
  })
})
