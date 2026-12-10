import { randomUUID } from 'crypto'
import { getPayload, type CollectionSlug, type Payload } from 'payload'

import config from '@payload-config'
import type { Role } from '@/cms/access/roles'
import type { Category, User } from '@/payload-types'

export const TEST_PASSWORD = 'correct-horse-battery'

let payloadPromise: Promise<Payload> | undefined

// vitest.setup.ts points DATABASE_URL at TEST_DATABASE_URL before payload.config.ts is loaded.
export function getTestPayload(): Promise<Payload> {
  if (!process.env.TEST_DATABASE_URL || process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must be set, and DATABASE_URL must point at it (see vitest.setup.ts)')
  }
  // resetDb wipes every collection, so a mis-set variable must never reach the dev or production database.
  if (!testDatabaseName(process.env.TEST_DATABASE_URL).endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must name a database ending in _test: the tests wipe it on every run')
  }
  payloadPromise ??= getPayload({ config })
  return payloadPromise
}

// The database name in a Postgres connection string (its path), or '' when it can't be read.
export function testDatabaseName(url: string): string {
  try {
    return decodeURIComponent(new URL(url).pathname.replace(/^\/+/, ''))
  } catch {
    return ''
  }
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

// Creates an active user with TEST_PASSWORD.
export async function makeUser(payload: Payload, role: Role, email?: string): Promise<User> {
  return payload.create({
    collection: 'users',
    data: {
      name: `Test ${role}`,
      role,
      active: true,
      email: email ?? `${role}-${randomUUID().slice(0, 8)}@pronalytics.ng`,
      password: TEST_PASSWORD,
    },
    overrideAccess: true,
    // The users beforeOperation hook only lets anonymous Local API creates through with this flag.
    context: { bootstrap: true },
  })
}

// A Lexical document holding one paragraph per argument.
export function richText(...paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      direction: null,
      format: '',
      indent: 0,
      version: 1,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        direction: null,
        format: '',
        indent: 0,
        version: 1,
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
      })),
    },
  } as const
}

export async function makeCategory(payload: Payload, name = 'Editorial'): Promise<Category> {
  return payload.create({
    collection: 'categories',
    overrideAccess: true,
    data: { name, slug: name.toLowerCase(), description: 'd', icon: 'pen', theme: 'gold', order: 1 },
  })
}

// The fields a post needs to pass validation. The slug is left out, so the server generates it.
export function postData(category: Category | number, overrides: Record<string, unknown> = {}): never {
  return {
    title: 'A post',
    excerpt: 'A short excerpt.',
    category: typeof category === 'number' ? category : category.id,
    body: richText('Some words in the body.'),
    ...overrides,
  } as never
}
