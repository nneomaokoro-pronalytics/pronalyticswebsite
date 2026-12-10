import { createLocalReq, type Payload } from 'payload'
import { beforeEach, describe, expect, test } from 'vitest'

import { accessLinkHandler } from '@/cms/endpoints/accessLink'
import type { User } from '@/payload-types'
import { createAdmin } from '@/scripts/create-admin'

import { getTestPayload, makeUser, resetDb, TEST_PASSWORD } from './helpers'

let payload: Payload

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
})

// Calls the access-link endpoint handler the way Payload's router would: a request carrying the
// logged-in user and the `:id` route param.
async function callAccessLink(as: User | null, id: number | string): Promise<Response> {
  const req = await createLocalReq({ user: as ?? undefined, req: { routeParams: { id } } }, payload)
  return accessLinkHandler(req)
}

async function issueLink(admin: User, target: User): Promise<{ url: string; kind: string; token: string }> {
  const res = await callAccessLink(admin, target.id)
  expect(res.status).toBe(200)
  const body = (await res.json()) as { url: string; kind: string }
  return { ...body, token: body.url.split('/').pop() as string }
}

async function readSessions(id: string): Promise<unknown[]> {
  const raw = await payload.db.findOne<{ id: string; sessions?: unknown[] }>({
    collection: 'users',
    where: { id: { equals: id } },
  })
  return raw?.sessions ?? []
}

const newUser = (email: string, password = 'a-long-enough-password') => ({
  email,
  name: 'New Person',
  password,
})

describe('creating users', () => {
  test('anonymous cannot create a user', async () => {
    await expect(
      payload.create({ collection: 'users', overrideAccess: false, data: newUser('anon@pronalytics.ng') }),
    ).rejects.toThrow()
    // Even with access overridden (as first-register does), an anonymous create is refused by the hook.
    await expect(payload.create({ collection: 'users', data: newUser('anon2@pronalytics.ng') })).rejects.toThrow()
    expect((await payload.count({ collection: 'users' })).totalDocs).toBe(0)
  })

  test('writer and editor cannot create users or change roles', async () => {
    const writer = await makeUser(payload, 'writer')
    const editor = await makeUser(payload, 'editor')

    const updated = await payload.update({
      collection: 'users',
      id: writer.id,
      data: { role: 'admin', active: true },
      user: writer,
      overrideAccess: false,
    })
    expect(updated.role).toBe('writer')
    expect((await payload.findByID({ collection: 'users', id: writer.id })).role).toBe('writer')

    await expect(
      payload.create({
        collection: 'users',
        data: newUser('made-by-editor@pronalytics.ng'),
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    // An editor cannot change someone else's role either.
    await expect(
      payload.update({
        collection: 'users',
        id: writer.id,
        data: { role: 'editor' },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  test('admin can create a user, who defaults to writer', async () => {
    const admin = await makeUser(payload, 'admin')
    const created = await payload.create({
      collection: 'users',
      data: newUser('new.writer@pronalytics.ng'),
      user: admin,
      overrideAccess: false,
    })
    expect(created.role).toBe('writer')
    expect(created.active).toBe(true)
    expect(created.hasLoggedIn).toBeFalsy()
  })

  test('rejects non-company email', async () => {
    const admin = await makeUser(payload, 'admin')
    const err = await payload
      .create({ collection: 'users', data: newUser('x@gmail.com'), user: admin, overrideAccess: false })
      .then(
        () => null,
        (e: unknown) => e as { message: string; data?: { errors?: { message: string }[] } },
      )
    expect(err).not.toBeNull()
    expect([err?.message, ...(err?.data?.errors ?? []).map((e) => e.message)].join(' ')).toContain('@pronalytics.ng')
  })

  test('rejects short password', async () => {
    const admin = await makeUser(payload, 'admin')
    expect('short-p').toHaveLength(7)
    // Where a submitted password stands (server-side bootstrap creates), it needs 8 characters.
    await expect(
      payload.create({
        collection: 'users',
        data: newUser('short@pronalytics.ng', 'short-p'),
        context: { bootstrap: true },
      }),
    ).rejects.toThrow('Password (at least 8 characters)')
    // So does changing your own password.
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { password: 'short-p' },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toThrow('Password (at least 8 characters)')
  })

  test('accepts a password of exactly 8 characters', async () => {
    const admin = await makeUser(payload, 'admin')
    expect('eight-ch').toHaveLength(8)
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { password: 'eight-ch' },
        user: admin,
        overrideAccess: false,
      }),
    ).resolves.toMatchObject({ id: admin.id })
  })
})

describe('nobody sets a password for someone else', () => {
  test("an admin-created user's submitted password does not log in", async () => {
    const admin = await makeUser(payload, 'admin')
    await payload.create({
      collection: 'users',
      data: newUser('invited@pronalytics.ng', 'typed-by-the-admin'),
      user: admin,
      overrideAccess: false,
    })
    await expect(
      payload.login({ collection: 'users', data: { email: 'invited@pronalytics.ng', password: 'typed-by-the-admin' } }),
    ).rejects.toThrow()
    // Even a short typed password is accepted, because it is thrown away.
    await payload.create({
      collection: 'users',
      data: newUser('invited2@pronalytics.ng', 'x'),
      user: admin,
      overrideAccess: false,
    })
  })

  test("an admin cannot change another user's password", async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    await expect(
      payload.update({
        collection: 'users',
        id: writer.id,
        data: { password: 'set-by-the-admin-1' },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toThrow("Use a reset link to change another person's password.")
    // Not through the Local API without a user either.
    await expect(
      payload.update({ collection: 'users', id: writer.id, data: { password: 'set-by-the-script-1' } }),
    ).rejects.toThrow("Use a reset link to change another person's password.")
    await payload.login({ collection: 'users', data: { email: writer.email, password: TEST_PASSWORD } })
    // Other changes by the admin still work.
    const renamed = await payload.update({
      collection: 'users',
      id: writer.id,
      data: { name: 'Renamed' },
      user: admin,
      overrideAccess: false,
    })
    expect(renamed.name).toBe('Renamed')
  })

  test('a user can change their own password', async () => {
    const writer = await makeUser(payload, 'writer')
    await payload.update({
      collection: 'users',
      id: writer.id,
      data: { password: 'my-own-new-password' },
      user: writer,
      overrideAccess: false,
    })
    await payload.login({ collection: 'users', data: { email: writer.email, password: 'my-own-new-password' } })
  })
})

describe('there is always an active admin', () => {
  const LAST_ADMIN = 'There must be at least one active admin.'

  test('the sole active admin cannot be demoted, deactivated or deleted', async () => {
    const admin = await makeUser(payload, 'admin')
    const asAdmin = { user: admin, overrideAccess: false } as const
    await expect(
      payload.update({ collection: 'users', id: admin.id, data: { role: 'editor' }, ...asAdmin }),
    ).rejects.toThrow(LAST_ADMIN)
    await expect(
      payload.update({ collection: 'users', id: admin.id, data: { active: false }, ...asAdmin }),
    ).rejects.toThrow(LAST_ADMIN)
    await expect(payload.delete({ collection: 'users', id: admin.id, ...asAdmin })).rejects.toThrow(LAST_ADMIN)

    // An inactive second admin doesn't count.
    const other = await makeUser(payload, 'admin')
    await payload.update({ collection: 'users', id: other.id, data: { active: false } })
    await expect(
      payload.update({ collection: 'users', id: admin.id, data: { role: 'writer' }, ...asAdmin }),
    ).rejects.toThrow(LAST_ADMIN)

    const after = await payload.findByID({ collection: 'users', id: admin.id })
    expect(after).toMatchObject({ role: 'admin', active: true })
  })

  test('bulk deletes and updates cannot remove every active admin', async () => {
    const a = await makeUser(payload, 'admin')
    const b = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const asA = { user: a, overrideAccess: false } as const
    const admins = { role: { equals: 'admin' } } as const
    const everyone = { id: { exists: true } } as const

    await expect(payload.delete({ collection: 'users', where: admins, ...asA })).rejects.toThrow(LAST_ADMIN)
    await expect(payload.delete({ collection: 'users', where: everyone, ...asA })).rejects.toThrow(LAST_ADMIN)
    await expect(
      payload.update({ collection: 'users', where: admins, data: { active: false }, ...asA }),
    ).rejects.toThrow(LAST_ADMIN)
    await expect(
      payload.update({ collection: 'users', where: admins, data: { role: 'editor' }, ...asA }),
    ).rejects.toThrow(LAST_ADMIN)

    // Nothing changed.
    const { docs } = await payload.find({ collection: 'users', sort: 'id', depth: 0 })
    expect(docs.map((u) => [u.id, u.role, u.active])).toEqual([
      [a.id, 'admin', true],
      [b.id, 'admin', true],
      [writer.id, 'writer', true],
    ])

    // A bulk change that leaves an active admin goes through.
    const { docs: deactivated } = await payload.update({
      collection: 'users',
      where: { id: { equals: b.id } },
      data: { active: false },
      ...asA,
    })
    expect(deactivated.map((u) => u.active)).toEqual([false])
    // B is now inactive, so A is the last active admin.
    await expect(payload.delete({ collection: 'users', where: admins, ...asA })).rejects.toThrow(LAST_ADMIN)
  })

  test('with two active admins, one can be demoted', async () => {
    const admin = await makeUser(payload, 'admin')
    const other = await makeUser(payload, 'admin')
    const demoted = await payload.update({
      collection: 'users',
      id: other.id,
      data: { role: 'editor' },
      user: admin,
      overrideAccess: false,
    })
    expect(demoted.role).toBe('editor')
    // Now admin is the last one.
    await expect(
      payload.delete({ collection: 'users', id: admin.id, user: admin, overrideAccess: false }),
    ).rejects.toThrow(LAST_ADMIN)
  })
})

describe('access links', () => {
  test('public forgotPassword is refused', async () => {
    const writer = await makeUser(payload, 'writer')
    await expect(
      payload.forgotPassword({
        collection: 'users',
        data: { email: writer.email },
        disableEmail: true,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    // Nothing was minted.
    const raw = await payload.db.findOne<{ id: number; resetPasswordToken?: string | null }>({
      collection: 'users',
      where: { id: { equals: writer.id } },
    })
    expect(raw?.resetPasswordToken ?? null).toBeNull()
  })

  test('access link is admin-only and single-use', async () => {
    const admin = await makeUser(payload, 'admin')
    const editor = await makeUser(payload, 'editor')
    const writer = await makeUser(payload, 'writer')

    expect((await callAccessLink(editor, writer.id)).status).toBe(403)
    expect((await callAccessLink(writer, writer.id)).status).toBe(403)
    expect((await callAccessLink(null, writer.id)).status).toBe(403)

    const { kind, url, token } = await issueLink(admin, writer)
    expect(kind).toBe('invite')
    expect(url).toMatch(/\/admin\/reset\/[^/]+$/)

    const reset = await payload.resetPassword({
      collection: 'users',
      data: { token, password: 'a-long-new-password' },
      overrideAccess: false,
    })
    expect(reset.token).toBeTruthy()
    const afterReset = await payload.db.findOne<{ id: number; resetPasswordToken?: string | null }>({
      collection: 'users',
      where: { id: { equals: writer.id } },
    })
    expect(afterReset?.resetPasswordToken ?? null).toBeNull()
    await expect(
      payload.resetPassword({
        collection: 'users',
        data: { token, password: 'another-long-password' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    // The new password works, and once the user has logged in the link becomes a reset link.
    await payload.login({ collection: 'users', data: { email: writer.email, password: 'a-long-new-password' } })
    expect((await issueLink(admin, writer)).kind).toBe('reset')
  })

  test('the access-link flag does not outlive the endpoint call', async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const req = await createLocalReq({ user: admin, req: { routeParams: { id: writer.id } } }, payload)
    expect((await accessLinkHandler(req)).status).toBe(200)
    expect(req.context.accessLink).toBeUndefined()
    await expect(
      payload.forgotPassword({ collection: 'users', data: { email: writer.email }, disableEmail: true, req }),
    ).rejects.toThrow()
  })

  test('a new link replaces the old one', async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const first = await issueLink(admin, writer)
    const second = await issueLink(admin, writer)
    await expect(
      payload.resetPassword({
        collection: 'users',
        data: { token: first.token, password: 'a-long-new-password' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await payload.resetPassword({
      collection: 'users',
      data: { token: second.token, password: 'a-long-new-password' },
      overrideAccess: false,
    })
  })

  test('reset with a short password is refused', async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const { token } = await issueLink(admin, writer)
    await expect(
      payload.resetPassword({ collection: 'users', data: { token, password: 'short-p' }, overrideAccess: false }),
    ).rejects.toThrow()
  })

  test('expired link fails', async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const { token } = await issueLink(admin, writer)
    await payload.update({
      collection: 'users',
      id: writer.id,
      data: { resetPasswordExpiration: new Date(Date.now() - 60_000).toISOString() } as Partial<User>,
      overrideAccess: true,
    })
    await expect(
      payload.resetPassword({
        collection: 'users',
        data: { token, password: 'a-long-new-password' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})

describe('deactivation', () => {
  test('inactive user cannot log in', async () => {
    const writer = await makeUser(payload, 'writer')
    await payload.update({ collection: 'users', id: writer.id, data: { active: false } })
    await expect(
      payload.login({ collection: 'users', data: { email: writer.email, password: TEST_PASSWORD } }),
    ).rejects.toThrow()
    expect(await readSessions(writer.id)).toHaveLength(0)
  })

  test('deactivating ends sessions', async () => {
    const admin = await makeUser(payload, 'admin')
    const writer = await makeUser(payload, 'writer')
    const { token } = await payload.login({
      collection: 'users',
      data: { email: writer.email, password: TEST_PASSWORD },
    })
    expect(await readSessions(writer.id)).toHaveLength(1)
    const headers = new Headers({ Authorization: `JWT ${token}` })
    expect((await payload.auth({ headers })).user?.id).toBe(writer.id)

    await payload.update({
      collection: 'users',
      id: writer.id,
      data: { active: false },
      user: admin,
      overrideAccess: false,
    })

    expect(await readSessions(writer.id)).toHaveLength(0)
    expect((await payload.auth({ headers })).user).toBeNull()
  })

  test('only an admin can deactivate', async () => {
    const writer = await makeUser(payload, 'writer')
    const updated = await payload.update({
      collection: 'users',
      id: writer.id,
      data: { active: false },
      user: writer,
      overrideAccess: false,
    })
    expect(updated.active).toBe(true)
  })
})

describe('createAdmin', () => {
  test('createAdmin refuses when an admin exists', async () => {
    const url = await createAdmin(payload, 'first.admin@pronalytics.ng', 'First Admin')
    expect(url).toMatch(/\/admin\/reset\/[^/]+$/)
    const created = await payload.find({
      collection: 'users',
      where: { email: { equals: 'first.admin@pronalytics.ng' } },
    })
    expect(created.docs[0]?.role).toBe('admin')

    // The printed link sets the admin's password.
    const token = url.split('/').pop() as string
    await payload.resetPassword({
      collection: 'users',
      data: { token, password: 'a-long-new-password' },
      overrideAccess: false,
    })

    await expect(createAdmin(payload, 'second.admin@pronalytics.ng', 'Second Admin')).rejects.toThrow(
      'An admin already exists',
    )
  })

  test('createAdmin still applies the email rule', async () => {
    await expect(createAdmin(payload, 'someone@gmail.com', 'Someone')).rejects.toThrow()
  })
})
