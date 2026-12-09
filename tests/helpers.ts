import { randomUUID } from 'crypto'
import { getPayload, type CollectionSlug, type Payload } from 'payload'

import config from '@payload-config'
import type { User } from '@/payload-types'

export const TEST_PASSWORD = 'correct-horse-battery'

let payloadPromise: Promise<Payload> | undefined

// vitest.setup.ts points DATABASE_URL at TEST_DATABASE_URL before payload.config.ts is loaded.
export function getTestPayload(): Promise<Payload> {
  if (!process.env.TEST_DATABASE_URL || process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must be set, and DATABASE_URL must point at it (see vitest.setup.ts)')
  }
  payloadPromise ??= getPayload({ config })
  return payloadPromise
}

// Payload's own record of schema pushes and migrations; tests never create these.
const KEEP: string[] = ['payload-migrations']

// Deletes every document in every collection, versions included. Collections go in reverse config order,
// so documents that reference others (posts) go before the ones they reference (categories, users, media).
export async function resetDb(payload: Payload): Promise<void> {
  const collections = [...payload.config.collections].reverse().filter((c) => !KEEP.includes(c.slug))
  for (const { slug, versions } of collections) {
    const collection = slug as CollectionSlug
    const { errors } = await payload.delete({
      collection,
      where: { id: { exists: true } },
      overrideAccess: true,
      depth: 0,
    })
    if (errors.length) throw new Error(`resetDb: could not delete from ${slug}: ${errors[0].message}`)
    if (versions) await payload.db.deleteVersions({ collection, where: {} })
  }
}

type Role = 'writer' | 'editor' | 'admin'

// Creates an active user with TEST_PASSWORD. Fields the users collection doesn't have yet (role and active
// arrive in Task 3) are left out.
export async function makeUser(payload: Payload, role: Role, email?: string): Promise<User> {
  const fieldNames = new Set(payload.collections.users.config.flattenedFields.map((f) => f.name))
  const wanted: Record<string, unknown> = { name: `Test ${role}`, role, active: true }
  const extra = Object.fromEntries(Object.entries(wanted).filter(([k]) => fieldNames.has(k)))

  return payload.create({
    collection: 'users',
    data: {
      ...extra,
      email: email ?? `${role}-${randomUUID().slice(0, 8)}@pronalytics.ng`,
      password: TEST_PASSWORD,
    },
    overrideAccess: true,
    // The users hook (Task 3) only lets anonymous Local API creates through with this flag.
    context: { bootstrap: true },
  })
}
