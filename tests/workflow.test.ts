import { createLocalReq, restoreVersionOperation, type Payload, type PayloadRequest } from 'payload'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import type { Category, Post, User } from '@/payload-types'

import { getTestPayload, makeCategory, makeUser, postData, resetDb } from './helpers'

let payload: Payload
let category: Category
let writer: User
let editor: User
let admin: User

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  category = await makeCategory(payload)
  writer = await makeUser(payload, 'writer')
  editor = await makeUser(payload, 'editor')
  admin = await makeUser(payload, 'admin')
})

const create = (user: User, overrides: Record<string, unknown> = {}) =>
  payload.create({ collection: 'posts', overrideAccess: false, user, data: postData(category, overrides) })

const save = (user: User, post: Post, data: Record<string, unknown>, draft = true) =>
  payload.update({ collection: 'posts', id: post.id, overrideAccess: false, user, draft, data })

// The latest version, which is where a draft save (a writer's every save) lands.
const latest = (post: Post) =>
  payload.findByID({ collection: 'posts', id: post.id, overrideAccess: true, depth: 0, draft: true })
const live = (post: Post) => payload.findByID({ collection: 'posts', id: post.id, overrideAccess: true, depth: 0 })

describe('reviewStatus', () => {
  test('a writer moves draft → in_review and it is saved', async () => {
    const post = await create(writer)
    expect(post.reviewStatus).toBe('draft')
    await save(writer, post, { reviewStatus: 'in_review' })
    expect((await latest(post)).reviewStatus).toBe('in_review')
  })

  test('a writer setting changes_requested keeps draft', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'changes_requested' })
    expect((await latest(post)).reviewStatus).toBe('draft')
  })

  test('a writer cannot create a post as changes_requested', async () => {
    const post = await create(writer, { reviewStatus: 'changes_requested' })
    expect((await latest(post)).reviewStatus).toBe('draft')
  })

  test('a writer cannot take a post out of review', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await save(writer, post, { reviewStatus: 'draft' })
    expect((await latest(post)).reviewStatus).toBe('in_review')
    await save(writer, post, { reviewStatus: 'changes_requested' })
    expect((await latest(post)).reviewStatus).toBe('in_review')
  })

  test('a writer editing a post in review keeps it in review', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await save(writer, post, { title: 'Edited while in review' })
    const doc = await latest(post)
    expect(doc.title).toBe('Edited while in review')
    expect(doc.reviewStatus).toBe('in_review')
  })

  test('an editor sets changes_requested with notes', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await save(editor, post, { reviewStatus: 'changes_requested', reviewNotes: 'Cite the circular.' })
    const doc = await latest(post)
    expect(doc.reviewStatus).toBe('changes_requested')
    expect(doc.reviewNotes).toBe('Cite the circular.')
  })

  test('a writer resubmits changes_requested → in_review, and cannot clear it to draft', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await save(editor, post, { reviewStatus: 'changes_requested', reviewNotes: 'Shorter.' })
    await save(writer, post, { reviewStatus: 'draft' })
    expect((await latest(post)).reviewStatus).toBe('changes_requested')
    await save(writer, post, { reviewStatus: 'in_review' })
    expect((await latest(post)).reviewStatus).toBe('in_review')
  })

  test('a writer bulk update cannot move reviewStatus illegally', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await payload.update({
      collection: 'posts',
      where: { id: { equals: post.id } },
      overrideAccess: false,
      user: writer,
      draft: true,
      data: { reviewStatus: 'changes_requested' },
    })
    expect((await latest(post)).reviewStatus).toBe('in_review')
  })

  test('an editor may set any status, including back to draft', async () => {
    const post = await create(writer)
    await save(editor, post, { reviewStatus: 'changes_requested' })
    expect((await latest(post)).reviewStatus).toBe('changes_requested')
    await save(editor, post, { reviewStatus: 'draft' })
    expect((await latest(post)).reviewStatus).toBe('draft')
  })

  test('an editor publishing a post in review leaves it draft for the next round', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    const published = await save(editor, post, { _status: 'published' }, false)
    expect(published._status).toBe('published')
    expect(published.reviewStatus).toBe('draft')
    expect((await live(post)).reviewStatus).toBe('draft')
  })

  test('a writer restoring an older version cannot move reviewStatus illegally', async () => {
    const post = await create(writer)
    const { docs } = await payload.findVersions({ collection: 'posts', where: { parent: { equals: post.id } } })
    const draftVersion = docs[0]
    await save(writer, post, { reviewStatus: 'in_review' })
    await save(editor, post, { reviewStatus: 'changes_requested', reviewNotes: 'Again.' })
    await restoreVersionOperation({
      id: draftVersion.id,
      collection: payload.collections.posts,
      draft: true,
      overrideAccess: false,
      req: await createLocalReq({ user: writer }, payload),
    })
    expect((await latest(post)).reviewStatus).toBe('changes_requested')
  })

  test('a system write (no user) may set any status', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: true,
      draft: true,
      data: { reviewStatus: 'changes_requested' },
    })
    expect((await latest(post)).reviewStatus).toBe('changes_requested')
  })
})

describe('in-review drafts are found with draft: true', () => {
  test("a writer's submission (a draft save) is found by a draft query on reviewStatus", async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    const { docs } = await payload.find({
      collection: 'posts',
      draft: true,
      overrideAccess: false,
      user: editor,
      where: { reviewStatus: { equals: 'in_review' } },
    })
    expect(docs.map((d) => d.id)).toEqual([post.id])
  })
})

describe('review notes', () => {
  // The admin's form state calls field read access with `data` (the document being edited), not `doc`.
  const readNotes = async (user: User, data: Record<string, unknown>) => {
    const field = payload.collections.posts.config.fields.find((f) => 'name' in f && f.name === 'reviewNotes')
    const read = field && 'access' in field ? field.access?.read : undefined
    if (!read) throw new Error('reviewNotes has no read access')
    return read({ req: await createLocalReq({ user: user as never }, payload), data } as never)
  }

  test("the post's writer can read the notes in the admin form; another writer cannot", async () => {
    const other = await makeUser(payload, 'writer')
    expect(await readNotes(writer, { createdBy: writer.id })).toBe(true)
    expect(await readNotes(other, { createdBy: writer.id })).toBe(false)
    expect(await readNotes(editor, { createdBy: writer.id })).toBe(true)
  })

  test("the post's writer reads the notes over the API", async () => {
    const post = await create(writer)
    await save(editor, post, { reviewStatus: 'changes_requested', reviewNotes: 'Shorter, please.' })
    const doc = await payload.findByID({
      collection: 'posts',
      id: post.id,
      draft: true,
      overrideAccess: false,
      user: writer,
    })
    expect(doc.reviewNotes).toBe('Shorter, please.')
  })
})

// --- Jobs ---------------------------------------------------------------------------------------------------------

const asReq = (user: User | null, headers: Record<string, string> = {}): Promise<PayloadRequest> =>
  createLocalReq({ user: user ? ({ ...user, collection: 'users' } as never) : undefined }, payload).then((req) => {
    req.headers = new Headers(headers)
    req.query = {}
    return req
  })

const scheduleInput = (post: Post, user: User) => ({
  type: 'publish',
  doc: { relationTo: 'posts', value: String(post.id) },
  user: { relationTo: 'users', value: user.id },
})

const queueAs = async (user: User, post: Post, waitUntil = new Date(Date.now() + 60 * 60 * 1000)) =>
  payload.jobs.queue({
    task: 'schedulePublish',
    input: scheduleInput(post, user) as never,
    waitUntil,
    overrideAccess: false,
    req: await asReq(user),
  })

const jobCount = async () => (await payload.count({ collection: 'payload-jobs', overrideAccess: true })).totalDocs

describe('scheduling', () => {
  test('a writer cannot queue a schedulePublish job; an editor can', async () => {
    const post = await create(writer)
    await expect(queueAs(writer, post)).rejects.toThrow()
    expect(await jobCount()).toBe(0)
    await queueAs(editor, post)
    expect(await jobCount()).toBe(1)
  })

  test('the payload-jobs collection itself is closed to writers', async () => {
    const post = await create(writer)
    const data = { taskSlug: 'schedulePublish', input: scheduleInput(post, writer) } as never
    await expect(
      payload.create({ collection: 'payload-jobs', overrideAccess: false, user: writer, data }),
    ).rejects.toThrow()
    expect(await jobCount()).toBe(0)

    const job = await payload.create({ collection: 'payload-jobs', overrideAccess: false, user: editor, data })
    expect(await jobCount()).toBe(1)

    await expect(payload.find({ collection: 'payload-jobs', overrideAccess: false, user: writer })).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'payload-jobs',
        id: job.id,
        overrideAccess: false,
        user: writer,
        data: { waitUntil: new Date().toISOString() } as never,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'payload-jobs', id: job.id, overrideAccess: false, user: writer }),
    ).rejects.toThrow()
    expect(await jobCount()).toBe(1)

    const { docs } = await payload.find({ collection: 'payload-jobs', overrideAccess: false, user: editor })
    expect(docs).toHaveLength(1)
  })

  test('a writer cannot cancel a job; an editor can', async () => {
    const post = await create(writer)
    const job = await queueAs(editor, post)
    await expect(
      payload.jobs.cancelByID({ id: job.id, overrideAccess: false, req: await asReq(writer) }),
    ).rejects.toThrow()
    await expect(
      payload.jobs.cancel({ where: { id: { equals: job.id } }, overrideAccess: false, req: await asReq(writer) }),
    ).rejects.toThrow()
    const stillQueued = await payload.findByID({ collection: 'payload-jobs', id: job.id, overrideAccess: true })
    expect(stillQueued.hasError).toBeFalsy()

    await payload.jobs.cancelByID({ id: job.id, overrideAccess: false, req: await asReq(editor) })
    const cancelled = await payload.findByID({ collection: 'payload-jobs', id: job.id, overrideAccess: true })
    expect(cancelled.hasError).toBe(true)
  })

  test('end to end: an editor schedules a draft 1 s ahead and running the queue publishes it', async () => {
    const post = await create(writer)
    await save(writer, post, { reviewStatus: 'in_review' })
    await queueAs(editor, post, new Date(Date.now() + 1000))
    await new Promise((r) => setTimeout(r, 1500))
    await payload.jobs.run({ overrideAccess: true })
    const doc = await live(post)
    expect(doc._status).toBe('published')
    expect(doc.publishedAt).toBeTruthy()
    expect(doc.reviewStatus).toBe('draft')
  })
})

describe('a writer editing a scheduled post (R12)', () => {
  const job = (id: number | string) =>
    payload.findByID({ collection: 'payload-jobs', id, overrideAccess: true, disableErrors: true })
  const runDue = async () => {
    await new Promise((r) => setTimeout(r, 1500))
    await payload.jobs.run({ overrideAccess: true })
  }

  test("cancels the schedule, so the writer's unreviewed draft is not published, and puts the post back in review", async () => {
    const post = await create(writer)
    await save(editor, post, { _status: 'published' }, false)
    const queued = await queueAs(editor, post, new Date(Date.now() + 1000))
    await save(writer, post, { title: 'Unreviewed title' })

    const cancelled = await job(queued.id)
    expect(cancelled?.hasError).toBe(true)
    expect((await latest(post)).reviewStatus).toBe('in_review')

    await runDue()
    const doc = await live(post)
    expect(doc.title).toBe('A post')
    expect((await latest(post)).title).toBe('Unreviewed title')
    expect((await job(queued.id))?.completedAt ?? null).toBeNull()
  })

  test('a never-published post stays unpublished', async () => {
    const post = await create(writer)
    await queueAs(editor, post, new Date(Date.now() + 1000))
    await save(writer, post, { title: 'Unreviewed title' })
    await runDue()
    expect((await live(post))._status).toBe('draft')
    expect((await latest(post)).reviewStatus).toBe('in_review')
  })

  test('a writer save that fails leaves the schedule in place', async () => {
    const post = await create(writer)
    const queued = await queueAs(editor, post)
    // Drafts skip validation, so an unknown category only fails at the database, after the hooks have run.
    await expect(save(writer, post, { title: 'Broken', category: '00000000-0000-7000-8000-000000000000' })).rejects.toThrow()
    expect((await job(queued.id))?.hasError).toBeFalsy()
    expect((await latest(post)).reviewStatus).toBe('draft')
  })

  test("an editor's own edit after scheduling keeps the schedule", async () => {
    const post = await create(writer)
    const queued = await queueAs(editor, post, new Date(Date.now() + 1000))
    await save(editor, post, { title: 'Edited by the editor' })
    expect((await job(queued.id))?.hasError).toBeFalsy()
    await runDue()
    const doc = await live(post)
    expect(doc._status).toBe('published')
    expect(doc.title).toBe('Edited by the editor')
  })

  test('a writer edit leaves posts without a pending schedule, and scheduled unpublishes, alone', async () => {
    const post = await create(writer)
    await save(editor, post, { _status: 'published' }, false)
    const unpublish = await payload.jobs.queue({
      task: 'schedulePublish',
      input: { ...scheduleInput(post, editor), type: 'unpublish' } as never,
      waitUntil: new Date(Date.now() + 60 * 60 * 1000),
      overrideAccess: false,
      req: await asReq(editor),
    })
    await save(writer, post, { title: 'Small fix' })
    expect((await job(unpublish.id))?.hasError).toBeFalsy()
    expect((await latest(post)).reviewStatus).toBe('draft')
  })
})

describe('job input.user is pinned to the editor who creates it (R13b)', () => {
  const createJob = (user: User, input: Record<string, unknown>) =>
    payload.create({
      collection: 'payload-jobs',
      overrideAccess: false,
      user,
      data: { taskSlug: 'schedulePublish', input } as never,
    })
  const userOf = (job: { input?: unknown }) => (job.input as { user?: { value?: unknown } })?.user?.value

  test("an editor can't name another user, or leave the user out", async () => {
    const post = await create(writer)
    const named = await createJob(editor, scheduleInput(post, admin))
    expect(userOf(named)).toBe(editor.id)
    const { user: _omit, ...withoutUser } = scheduleInput(post, admin)
    expect(userOf(await createJob(editor, withoutUser))).toBe(editor.id)

    const updated = await payload.update({
      collection: 'payload-jobs',
      id: named.id,
      overrideAccess: false,
      user: editor,
      data: { input: scheduleInput(post, admin) } as never,
    })
    expect(userOf(updated)).toBe(editor.id)
  })

  test('an admin may name another user', async () => {
    const post = await create(writer)
    expect(userOf(await createJob(admin, scheduleInput(post, editor)))).toBe(editor.id)
  })
})

describe('the /api/payload-jobs/run endpoint', () => {
  const SECRET = 'test-cron-secret-0123456789'
  let saved: string | undefined
  beforeEach(() => {
    saved = process.env.CRON_SECRET
    process.env.CRON_SECRET = SECRET
  })
  afterEach(() => {
    if (saved === undefined) delete process.env.CRON_SECRET
    else process.env.CRON_SECRET = saved
  })

  const run = async (req: PayloadRequest) => {
    const endpoint = payload.collections['payload-jobs'].config.endpoints
    const handler = Array.isArray(endpoint) ? endpoint.find((e) => e.path === '/run')?.handler : undefined
    if (!handler) throw new Error('no /run endpoint')
    return (await handler(req)).status
  }

  test('rejects a request with no user and no bearer', async () => {
    expect(await run(await asReq(null))).toBe(401)
  })

  test('rejects a wrong bearer, and a writer', async () => {
    expect(await run(await asReq(null, { authorization: 'Bearer wrong' }))).toBe(401)
    expect(await run(await asReq(writer))).toBe(401)
  })

  test('rejects the bearer when CRON_SECRET is unset', async () => {
    delete process.env.CRON_SECRET
    expect(await run(await asReq(null, { authorization: 'Bearer ' }))).toBe(401)
    expect(await run(await asReq(null, { authorization: 'Bearer undefined' }))).toBe(401)
  })

  test('accepts the bearer, an editor and an admin', async () => {
    expect(await run(await asReq(null, { authorization: `Bearer ${SECRET}` }))).toBe(200)
    expect(await run(await asReq(editor))).toBe(200)
    expect(await run(await asReq(admin))).toBe(200)
  })

  test('payload.jobs.run without a user and without overrideAccess rejects', async () => {
    await expect(payload.jobs.run({ overrideAccess: false, req: await asReq(null) })).rejects.toThrow()
  })
})
