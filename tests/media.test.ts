import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest'

import { storagePlugins } from '@/cms/storage'

import { getTestPayload, makeUser, resetDb } from './helpers'

let payload: Payload
let png: Buffer

beforeAll(async () => {
  png = await sharp({ create: { width: 2000, height: 1400, channels: 3, background: '#335577' } })
    .png()
    .toBuffer()
})

beforeEach(async () => {
  payload = await getTestPayload()
  await resetDb(payload)
})

// Deleting the documents also removes the files they put in ./media.
afterEach(async () => {
  await resetDb(payload)
})

const upload = (user: Awaited<ReturnType<typeof makeUser>>, alt: string | null = 'A photo') =>
  payload.create({
    collection: 'media',
    overrideAccess: false,
    user,
    data: (alt === null ? {} : { alt }) as never,
    file: { data: png, mimetype: 'image/png', name: `test-${Date.now()}-${Math.random()}.png`, size: png.length },
  })

describe('media', () => {
  test('uploading without alt text is rejected', async () => {
    const writer = await makeUser(payload, 'writer')
    await expect(upload(writer, null)).rejects.toThrow()
  })

  // Payload already refuses SVGs carrying scripts; the mimeTypes allow-list refuses every SVG.
  test('an SVG upload is rejected, even a harmless-looking one', async () => {
    const writer = await makeUser(payload, 'writer')
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>',
    )
    await expect(
      payload.create({
        collection: 'media',
        overrideAccess: false,
        user: writer,
        data: { alt: 'x' },
        file: { data: svg, mimetype: 'image/svg+xml', name: 'shape.svg', size: svg.length },
      }),
    ).rejects.toThrow()
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(0)
  })

  test('anonymous users cannot upload', async () => {
    await expect(
      payload.create({
        collection: 'media',
        overrideAccess: false,
        data: { alt: 'x' },
        file: { data: png, mimetype: 'image/png', name: 'anon.png', size: png.length },
      }),
    ).rejects.toThrow()
  })

  test('an upload gets card, hero and og sizes as webp', async () => {
    const writer = await makeUser(payload, 'writer')
    const doc = await upload(writer)
    const { card, hero, og } = doc.sizes!
    expect(card?.filename).toMatch(/\.webp$/)
    expect(hero?.filename).toMatch(/\.webp$/)
    expect(og?.filename).toMatch(/\.webp$/)
    expect(og?.width).toBe(1200)
    expect(og?.height).toBe(630)
    expect(card?.width).toBe(800)
    expect(hero?.width).toBe(1800)
  })

  test('createdBy is the uploader and a client cannot choose it', async () => {
    const a = await makeUser(payload, 'writer')
    const b = await makeUser(payload, 'writer')
    const doc = await payload.create({
      collection: 'media',
      overrideAccess: false,
      user: a,
      data: { alt: 'x', createdBy: b.id } as never,
      file: { data: png, mimetype: 'image/png', name: 'by.png', size: png.length },
    })
    const stored = await payload.findByID({ collection: 'media', id: doc.id, overrideAccess: true, depth: 0 })
    expect(stored.createdBy).toBe(a.id)
  })

  test('a writer cannot change, replace or delete an upload, not even their own', async () => {
    const writer = await makeUser(payload, 'writer')
    const mine = await upload(writer)
    const asWriter = { collection: 'media', id: mine.id, overrideAccess: false, user: writer } as const
    await expect(payload.update({ ...asWriter, data: { alt: 'Changed', caption: 'Changed' } })).rejects.toThrow(/not allowed/)
    const other = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#aa0000' } })
      .png()
      .toBuffer()
    await expect(
      payload.update({
        ...asWriter,
        data: {},
        file: { data: other, mimetype: 'image/png', name: `swap-${Date.now()}.png`, size: other.length },
      }),
    ).rejects.toThrow(/not allowed/)
    await expect(payload.delete(asWriter)).rejects.toThrow(/not allowed/)
    const stored = await payload.findByID({ collection: 'media', id: mine.id, overrideAccess: true, depth: 0 })
    expect(stored.alt).toBe('A photo')
    expect(stored.filename).toBe(mine.filename)
    expect(stored.width).toBe(2000)
  })

  test("an editor can change and replace any upload's file, alt and caption", async () => {
    const writer = await makeUser(payload, 'writer')
    const editor = await makeUser(payload, 'editor')
    const doc = await upload(writer)
    const other = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#00aa00' } })
      .png()
      .toBuffer()
    const updated = await payload.update({
      collection: 'media',
      id: doc.id,
      overrideAccess: false,
      user: editor,
      data: { alt: 'Fixed alt', caption: 'A caption' },
      file: { data: other, mimetype: 'image/png', name: `fixed-${Date.now()}.png`, size: other.length },
    })
    expect(updated.alt).toBe('Fixed alt')
    expect(updated.caption).toBe('A caption')
    expect(updated.width).toBe(900)
  })

  test('an editor can delete any upload', async () => {
    const writer = await makeUser(payload, 'writer')
    const editor = await makeUser(payload, 'editor')
    const doc = await upload(writer)
    await payload.delete({ collection: 'media', id: doc.id, overrideAccess: false, user: editor })
    const left = await payload.find({ collection: 'media', overrideAccess: true })
    expect(left.totalDocs).toBe(0)
  })

  test('anyone can read media', async () => {
    const writer = await makeUser(payload, 'writer')
    await upload(writer)
    const res = await payload.find({ collection: 'media', overrideAccess: false })
    expect(res.totalDocs).toBe(1)
  })
})

describe('storagePlugins', () => {
  const VARS = ['R2_BUCKET', 'R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_PUBLIC_URL']
  const saved: Record<string, string | undefined> = {}

  beforeEach(() => {
    for (const v of VARS) saved[v] = process.env[v]
  })
  afterEach(() => {
    for (const v of VARS) {
      if (saved[v] === undefined) delete process.env[v]
      else process.env[v] = saved[v]
    }
  })

  test('returns one plugin when all R2 variables are set', () => {
    for (const v of VARS) process.env[v] = `https://${v.toLowerCase()}.example.com`
    expect(storagePlugins()).toHaveLength(1)
  })

  test('returns none when any R2 variable is missing', () => {
    for (const v of VARS) process.env[v] = 'x'
    for (const v of VARS) {
      const keep = process.env[v]
      delete process.env[v]
      expect(storagePlugins()).toEqual([])
      process.env[v] = keep
    }
  })
})
