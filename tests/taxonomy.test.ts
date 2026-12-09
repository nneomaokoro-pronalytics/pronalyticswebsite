import type { Payload } from 'payload'
import { beforeEach, describe, expect, test } from 'vitest'

import { CATEGORY_SEED } from '@/cms/seed/categories'
import { up as seedCategories } from '@/migrations/20261209_181500_seed_categories'

import { getTestPayload, makeCategory, makeUser, postData, resetDb } from './helpers'

let payload: Payload

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
})

describe('categories', () => {
  test('a writer cannot create a category', async () => {
    const writer = await makeUser(payload, 'writer')
    await expect(
      payload.create({ collection: 'categories', overrideAccess: false, user: writer, data: seedRow('Alpha') }),
    ).rejects.toThrow()
  })

  test('an editor can create a category', async () => {
    const editor = await makeUser(payload, 'editor')
    const doc = await payload.create({
      collection: 'categories',
      overrideAccess: false,
      user: editor,
      // The slug is generated from the name, so the generated type's required slug is left out.
      data: { ...seedRow('Alpha'), slug: undefined } as never,
    })
    expect(doc.slug).toBe('alpha')
  })

  test('anonymous users can read categories', async () => {
    await payload.create({ collection: 'categories', overrideAccess: true, data: seedRow('Alpha') })
    const res = await payload.find({ collection: 'categories', overrideAccess: false })
    expect(res.totalDocs).toBe(1)
  })

  test('the seed migration creates the 10 categories in order', async () => {
    await seedCategories({ payload, req: { payload } as never, db: payload.db } as never)
    const res = await payload.find({ collection: 'categories', sort: 'order', limit: 20, overrideAccess: true })
    expect(res.docs.map((c) => c.name)).toEqual([
      'E-Invoicing',
      'VAT & Tax',
      'AML & KYC',
      'Payroll & HR',
      'Audit & Compliance',
      'ERP & Integration',
      'African Markets',
      'Industry News',
      'NRS Updates',
      'Editorial',
    ])
    const by = Object.fromEntries(res.docs.map((c) => [c.name, `${c.theme}/${c.icon}`]))
    expect(by['E-Invoicing']).toBe('navy/document')
    expect(by['Editorial']).toBe('gold/pen')
    expect(res.docs.map((c) => c.slug)).toEqual(CATEGORY_SEED.map((c) => c.slug))
  })

  test('deleting a category used by a post rejects with 409 and "used by 1 posts"', async () => {
    const editor = await makeUser(payload, 'editor')
    const category = await makeCategory(payload, 'Alpha')
    await payload.create({ collection: 'posts', overrideAccess: true, data: postData(category) })
    const attempt = payload.delete({ collection: 'categories', id: category.id, overrideAccess: false, user: editor })
    await expect(attempt).rejects.toThrow('This category is used by 1 posts. Move them first.')
    await expect(attempt).rejects.toMatchObject({ status: 409 })
    expect((await payload.count({ collection: 'categories' })).totalDocs).toBe(1)
  })

  test("deleting a category used only by a post's draft version rejects", async () => {
    const editor = await makeUser(payload, 'editor')
    const used = await makeCategory(payload, 'Alpha')
    const other = await makeCategory(payload, 'Beta')
    const post = await payload.create({ collection: 'posts', overrideAccess: true, data: postData(other) })
    // A draft save writes only the version, so the main row still points at Beta.
    await payload.update({ collection: 'posts', id: post.id, draft: true, data: { category: used.id } })
    const attempt = payload.delete({ collection: 'categories', id: used.id, overrideAccess: false, user: editor })
    await expect(attempt).rejects.toThrow('This category is used by 1 posts. Move them first.')
    // Beta: the first post's main row, and a second post's main row and latest version (counted once).
    await payload.create({ collection: 'posts', overrideAccess: true, data: postData(other, { title: 'Second' }) })
    await expect(
      payload.delete({ collection: 'categories', id: other.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow('This category is used by 2 posts. Move them first.')
  })

  test('an unused category can be deleted', async () => {
    const editor = await makeUser(payload, 'editor')
    const category = await makeCategory(payload, 'Alpha')
    await payload.delete({ collection: 'categories', id: category.id, overrideAccess: false, user: editor })
    expect((await payload.count({ collection: 'categories' })).totalDocs).toBe(0)
  })
})

describe('tags', () => {
  test('a writer can create a tag but not update or delete it', async () => {
    const writer = await makeUser(payload, 'writer')
    const tag = await payload.create({
      collection: 'tags',
      overrideAccess: false,
      user: writer,
      data: { name: 'Deadline' } as never,
    })
    expect(tag.slug).toBe('deadline')
    await expect(
      payload.update({ collection: 'tags', id: tag.id, overrideAccess: false, user: writer, data: { name: 'X' } }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'tags', id: tag.id, overrideAccess: false, user: writer }),
    ).rejects.toThrow()
  })

  test('a long name gives a capped slug; a typed slug over 120 characters is refused', async () => {
    const name = 'Withholding tax on cross border digital services '.repeat(4).trim()
    const tag = await payload.create({ collection: 'tags', overrideAccess: true, data: { name } as never })
    expect(tag.slug.length).toBeLessThanOrEqual(120)
    expect(tag.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    await expect(
      payload.create({ collection: 'tags', overrideAccess: true, data: { name: 'Other', slug: 'b'.repeat(121) } }),
    ).rejects.toMatchObject({
      data: { errors: [expect.objectContaining({ path: 'slug', message: expect.stringMatching(/at most 120/) })] },
    })
    await expect(
      payload.create({
        collection: 'categories',
        overrideAccess: true,
        data: { ...seedRow('Long'), slug: 'c'.repeat(121) },
      }),
    ).rejects.toMatchObject({
      data: { errors: [expect.objectContaining({ path: 'slug', message: expect.stringMatching(/at most 120/) })] },
    })
  })

  test('anonymous users can read tags', async () => {
    await payload.create({ collection: 'tags', overrideAccess: true, data: { name: 'Deadline' } as never })
    const res = await payload.find({ collection: 'tags', overrideAccess: false })
    expect(res.totalDocs).toBe(1)
  })
})

function seedRow(name: string) {
  return { name, slug: name.toLowerCase(), description: 'd', icon: 'pen' as const, theme: 'gold' as const, order: 1 }
}
