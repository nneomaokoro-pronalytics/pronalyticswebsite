import type { Payload } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import type { Category, User } from '@/payload-types'

import { getTestPayload, makeCategory, makeUser, postData, resetDb, richText } from './helpers'

// The published read goes through unstable_cache, which needs a Next request: run the function directly.
vi.mock('next/cache', () => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  unstable_cache: (fn: unknown) => fn,
}))

import { ArticleBody } from '@/cms/lexical'
import { resolveArticle } from '@/cms/preview'
import { _getPostBySlug } from '@/cms/queries'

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

afterEach(async () => {
  await resetDb(payload)
})

// A writer's post that an editor published, then a pending draft edit by the writer; and a never-published draft.
async function seed() {
  const live = await payload.create({
    collection: 'posts',
    user: writer,
    overrideAccess: true,
    data: postData(category, { title: 'Live', slug: 'live' }),
  })
  await payload.update({
    collection: 'posts',
    id: live.id,
    user: editor,
    overrideAccess: true,
    data: { _status: 'published' },
  })
  await payload.update({
    collection: 'posts',
    id: live.id,
    user: writer,
    overrideAccess: true,
    draft: true,
    data: { title: 'Live, edited' },
  })
  await payload.create({
    collection: 'posts',
    user: writer,
    overrideAccess: true,
    data: postData(category, { title: 'Unpublished', slug: 'unpublished' }),
  })
}

describe('resolveArticle: the article page draft gate', () => {
  const as = (user: User | null, draftModeEnabled = true) => {
    const getUser = vi.fn(async () => user)
    return { opts: { draftModeEnabled, getUser }, getUser }
  }

  test('draft-mode cookie with no CMS session: the published version, not a preview', async () => {
    await seed()
    const { opts } = as(null)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live' }, preview: false })
    expect(await resolveArticle('unpublished', opts)).toEqual({ post: null, preview: false })
  })

  test('draft mode off: the published version, and the session is never looked at', async () => {
    await seed()
    const { opts, getUser } = as(editor, false)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live' }, preview: false })
    expect(await resolveArticle('unpublished', opts)).toEqual({ post: null, preview: false })
    expect(getUser).not.toHaveBeenCalled()
  })

  test("a writer on another writer's post: only the published version, not marked as a preview", async () => {
    await seed()
    const { opts } = as(other)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live' }, preview: false })
    expect(await resolveArticle('unpublished', opts)).toEqual({ post: null, preview: true })
  })

  test('a writer on their own post: the draft', async () => {
    await seed()
    const { opts } = as(writer)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live, edited' }, preview: true })
    expect(await resolveArticle('unpublished', opts)).toMatchObject({ post: { title: 'Unpublished' }, preview: true })
  })

  test('an editor: any draft', async () => {
    await seed()
    const { opts } = as(editor)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live, edited' }, preview: true })
    expect(await resolveArticle('unpublished', opts)).toMatchObject({ post: { title: 'Unpublished' }, preview: true })
  })

  test('a live post with no pending edit is not marked as a preview', async () => {
    await seed()
    // The editor publishes the writer's pending edit: what is live is then the newest version.
    const { docs } = await payload.find({ collection: 'posts', where: { slug: { equals: 'live' } }, depth: 0 })
    await payload.update({
      collection: 'posts',
      id: docs[0].id,
      user: editor,
      overrideAccess: true,
      data: { _status: 'published' },
    })
    const { opts } = as(editor)
    expect(await resolveArticle('live', opts)).toMatchObject({ post: { title: 'Live, edited' }, preview: false })
  })
})

describe('internal links in a rendered article', () => {
  test('link to a published post by slug, and never print an unpublished post’s slug', async () => {
    const published = await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: postData(category, { title: 'Target', slug: 'target-live', _status: 'published' }),
    })
    const draft = await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: postData(category, { title: 'Hidden', slug: 'hidden-upcoming' }),
    })
    const internal = (id: number) => ({
      type: 'link',
      direction: null,
      format: '',
      indent: 0,
      version: 3,
      fields: { linkType: 'internal', newTab: false, doc: { relationTo: 'posts', value: id } },
      children: [{ type: 'text', text: `to ${id}`, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
    })
    const body = richText('x') as unknown as { root: { children: { children: unknown[] }[] } }
    body.root.children[0].children = [internal(published.id), internal(draft.id)]
    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: postData(category, { title: 'Source', slug: 'source', _status: 'published', body }),
    })

    const post = await _getPostBySlug('source')
    const html = renderToStaticMarkup(createElement(ArticleBody, { data: post!.body as never }))
    expect(html).toContain('href="/blog/target-live"')
    expect(html).not.toContain('hidden-upcoming')
    expect(html).toContain('href="/blog"')
  })
})
