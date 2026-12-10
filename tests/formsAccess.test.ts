import type { Payload } from 'payload'
import { beforeEach, describe, expect, test } from 'vitest'

import type { Submission, Subscriber, User } from '@/payload-types'

import { getTestPayload, makeUser, resetDb } from './helpers'

let payload: Payload
let writer: User
let editor: User
let editor2: User
let admin: User
let submission: Submission
let subscriber: Subscriber

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
  writer = await makeUser(payload, 'writer')
  editor = await makeUser(payload, 'editor')
  editor2 = await makeUser(payload, 'editor')
  admin = await makeUser(payload, 'admin')
  submission = await payload.create({
    collection: 'submissions',
    overrideAccess: true,
    data: { form: 'contact', name: 'Ada Obi', email: 'ada@example.com', message: 'Hello', status: 'new' },
  })
  subscriber = await payload.create({
    collection: 'subscribers',
    overrideAccess: true,
    data: { email: 'sub@example.com', sourcePath: '/blog' },
  })
})

describe('submissions and subscribers access', () => {
  test('a writer cannot read submissions or subscribers', async () => {
    for (const collection of ['submissions', 'subscribers'] as const) {
      await expect(payload.find({ collection, overrideAccess: false, user: writer })).rejects.toThrow(/not allowed/)
    }
  })

  test('an editor reads both lists', async () => {
    for (const collection of ['submissions', 'subscribers'] as const) {
      const result = await payload.find({ collection, overrideAccess: false, user: editor })
      expect(result.totalDocs).toBe(1)
    }
  })

  test('an editor updates status, owner and notes', async () => {
    const updated = await payload.update({
      collection: 'submissions',
      id: submission.id,
      overrideAccess: false,
      user: editor,
      depth: 0,
      data: { status: 'contacted', owner: editor2.id, notes: 'Called' },
    })
    expect(updated.status).toBe('contacted')
    expect(updated.owner).toBe(editor2.id)
    expect(updated.notes).toBe('Called')
  })

  test('an editor cannot change what the visitor submitted', async () => {
    const updated = await payload.update({
      collection: 'submissions',
      id: submission.id,
      overrideAccess: false,
      user: editor,
      data: { email: 'x@example.com', name: 'X' },
    })
    expect(updated.email).toBe('ada@example.com')
    expect(updated.name).toBe('Ada Obi')
    const stored = await payload.findByID({ collection: 'submissions', id: submission.id, overrideAccess: true })
    expect(stored.email).toBe('ada@example.com')
    expect(stored.name).toBe('Ada Obi')
  })

  test('an editor cannot change a subscriber address', async () => {
    const updated = await payload.update({
      collection: 'subscribers',
      id: subscriber.id,
      overrideAccess: false,
      user: editor,
      data: { email: 'Sub@Example.com', sourcePath: '/x' },
    })
    expect(updated.email).toBe('sub@example.com')
    const stored = await payload.findByID({ collection: 'subscribers', id: subscriber.id, overrideAccess: true })
    expect(stored.email).toBe('sub@example.com')
    expect(stored.sourcePath).toBe('/blog')
  })

  test('an editor cannot delete; an admin can', async () => {
    await expect(
      payload.delete({ collection: 'submissions', id: submission.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow(/not allowed/)
    await payload.delete({ collection: 'submissions', id: submission.id, overrideAccess: false, user: admin })
    await expect(
      payload.delete({ collection: 'subscribers', id: subscriber.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow(/not allowed/)
    await payload.delete({ collection: 'subscribers', id: subscriber.id, overrideAccess: false, user: admin })
  })

  test('nobody creates through the API', async () => {
    await expect(
      payload.create({
        collection: 'submissions',
        overrideAccess: false,
        user: admin,
        data: { form: 'contact', name: 'N', email: 'n@example.com', status: 'new' },
      }),
    ).rejects.toThrow(/not allowed/)
    await expect(
      payload.create({
        collection: 'subscribers',
        overrideAccess: false,
        user: admin,
        data: { email: 'n@example.com' },
      }),
    ).rejects.toThrow(/not allowed/)
  })

  test('owner only accepts editors and admins', async () => {
    await expect(
      payload.update({
        collection: 'submissions',
        id: submission.id,
        overrideAccess: false,
        user: admin,
        data: { owner: writer.id },
      }),
    ).rejects.toMatchObject({ name: 'ValidationError' })
  })

  test('subscribers.email is unique', async () => {
    await expect(
      payload.create({
        collection: 'subscribers',
        overrideAccess: true,
        data: { email: 'sub@example.com' },
      }),
    ).rejects.toThrow()
  })
})

describe('user visibility', () => {
  const ids = async (user: User) =>
    (await payload.find({ collection: 'users', overrideAccess: false, user, pagination: false })).docs
      .map((u) => u.id)
      .sort()

  test('an editor can read other editors and admins, not writers', async () => {
    expect(await ids(editor)).toEqual([editor.id, editor2.id, admin.id].sort())
  })

  test('a writer still reads only themselves', async () => {
    expect(await ids(writer)).toEqual([writer.id])
  })
})
