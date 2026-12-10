import { beforeEach, describe, expect, it } from 'vitest'

import { countNewSubmissions } from '@/cms/admin/NewSubmissions'

import { getTestPayload, makeUser, resetDb } from './helpers'

describe('countNewSubmissions', () => {
  beforeEach(async () => {
    await resetDb(await getTestPayload())
  })

  it('is null for a writer', async () => {
    const payload = await getTestPayload()
    const writer = await makeUser(payload, 'writer')
    expect(await countNewSubmissions(payload, writer)).toBeNull()
  })

  it('is null without a user', async () => {
    const payload = await getTestPayload()
    expect(await countNewSubmissions(payload, null)).toBeNull()
  })

  it('counts only new submissions for an editor', async () => {
    const payload = await getTestPayload()
    const editor = await makeUser(payload, 'editor')
    for (const [name, status] of [
      ['A', 'new'],
      ['B', 'new'],
      ['C', 'contacted'],
    ] as const) {
      await payload.create({
        collection: 'submissions',
        data: { form: 'contact', name, email: `${name.toLowerCase()}@example.com`, status },
        overrideAccess: true,
      })
    }
    expect(await countNewSubmissions(payload, editor)).toBe(2)
  })
})
