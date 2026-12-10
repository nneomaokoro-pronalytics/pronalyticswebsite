import crypto from 'crypto'
import { readdirSync, readFileSync } from 'fs'
import path from 'path'

import { validateUrl } from '@payloadcms/richtext-lexical'
import { Window } from 'happy-dom'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import { capSlug, slugify } from '@/cms/fields/slug'

// One-off import of the blog from the previous CMS (a Supabase export in `existing-blogs/`) into Payload.
//
//   bun run cms:import-legacy                        dry run: converts every post and prints the report, writes nothing
//   bun run cms:import-legacy -- import              imports every post
//   bun run cms:import-legacy -- import only=<slug>  imports one post (to check it on the site first)
//   ... author=<email>                               records an existing CMS user as each post's creator
//   ... dir=<path>                                   reads the export from <path> instead of existing-blogs/
//
// In the production container: `npm run cms:import-legacy`, read the report, then `npm run cms:import-legacy -- import`.
// `payload run` passes on only plain words (it swallows `--flags`), hence `import` rather than `--dry-run`: without
// the word nothing is written, so a mistyped flag can only ever give a dry run.
//
// - Each post keeps its old slug, so its old URL keeps working. A slug the CMS would not accept as is (a trailing
//   hyphen) is cleaned, and the old one stored in `previousSlugs`, which redirects.
// - Images (covers and images in the body) are downloaded from the old storage and uploaded to Media, so R2 in
//   production. Images wider than 2400 px or over 5 MB are scaled down and stored as WebP.
// - Re-runnable: a post whose slug is already taken is skipped, and an image already uploaded (same file name) is
//   reused. A run that fails part way can simply be run again.
// - The export has no categories, so each post gets one from keywords in its title (CATEGORY_RULES, then
//   CATEGORY_OVERRIDES). The dry run prints the result.
// - Nothing in the export maps to subtitles, canonical URLs or gating; the report lists the posts that had them.
//
// Writes pass `disableRevalidate`: this runs outside the Next server, which cannot see the change. The blog's cache
// expires on its own within a minute (CACHE_SECONDS in cms/queries.ts), so the posts show without a restart.
const context = { disableRevalidate: true }

const DEFAULT_DIR = 'existing-blogs'
const POSTS_FILE = /^blog_posts-export-.*\.csv$/

// --- Categories -----------------------------------------------------------------------------------------------

// First match on the lowercased title wins; anything else is VAT & Tax (income tax, CIT, WHT, VAT, clearance).
const CATEGORY_RULES: [RegExp, string][] = [
  [/\bpronalytics (attends|is at|officially)\b|\bmoonshot\b|\bagm\b/, 'industry-news'],
  [/\bafrica|\bbenin\b/, 'african-markets'],
  [/\berp\b|\bsap\b|\bapi\b|\bpos systems?\b|billing systems/, 'erp-integration'],
  [/e-?invoic|\birn\b|invoice reference number/, 'e-invoicing'],
  [/payroll|\bpaye\b/, 'payroll-hr'],
  [
    /\baudit|continuous compliance|\bcbn\b|microfinance|financial data|financial operations|outgrown manual/,
    'audit-compliance',
  ],
  [/reform bills|nigeria tax act|\bnta\b|\bregulations\b/, 'nrs-updates'],
]
const DEFAULT_CATEGORY = 'vat-tax'

// Old slug → category slug, for posts the rules get wrong.
const CATEGORY_OVERRIDES: Record<string, string> = {
  'claim-tax-deductions-legally-nigeria': 'vat-tax',
}

const categoryFor = (post: LegacyPost): string =>
  CATEGORY_OVERRIDES[post.slug] ??
  CATEGORY_RULES.find(([rule]) => rule.test(post.title.toLowerCase()))?.[1] ??
  DEFAULT_CATEGORY

// --- The export -----------------------------------------------------------------------------------------------

type LegacyPost = {
  id: string
  title: string
  subtitle: string
  slug: string
  excerpt: string
  content: string
  featured_image_url: string
  status: string
  published_at: string
  seo_title: string
  meta_description: string
  canonical_url: string
  social_image_url: string
  is_gated: string
}

const COLUMNS = ['id', 'title', 'slug', 'excerpt', 'content', 'featured_image_url', 'status', 'published_at']

// The export is semicolon-separated, with double-quoted fields (quotes doubled inside) that may span lines.
function parseCSV(text: string, delimiter = ';'): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') field += c
      else if (text[i + 1] === '"') field += text[++i]
      else quoted = false
    } else if (c === '"' && field === '') quoted = true
    else if (c === delimiter) {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field || row.length) rows.push([...row, field])

  const [header, ...body] = rows.filter((r) => r.length > 1 || r[0])
  return body.map((r, n) => {
    if (r.length !== header.length)
      throw new Error(`CSV row ${n + 2} has ${r.length} fields, the header ${header.length}`)
    return Object.fromEntries(header.map((name, i) => [name, r[i]]))
  })
}

function readExport(dir: string): LegacyPost[] {
  const file = readdirSync(dir).find((name) => POSTS_FILE.test(name))
  if (!file) throw new Error(`No blog_posts-export-*.csv in ${dir}`)
  const rows = parseCSV(readFileSync(path.join(dir, file), 'utf8').replace(/^﻿/, ''))
  const missing = COLUMNS.filter((column) => !(column in (rows[0] ?? {})))
  if (missing.length) throw new Error(`${file} lacks the columns ${missing.join(', ')}`)
  return rows as LegacyPost[]
}

// "2026-03-26 23:59:16.763+00" → ISO.
function parseTimestamp(value: string): string | undefined {
  if (!value) return undefined
  const date = new Date(
    value
      .trim()
      .replace(' ', 'T')
      .replace(/([+-]\d\d)$/, '$1:00'),
  )
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

// The CMS caps excerpts at 240 characters: cut at a word, with an ellipsis.
function fitExcerpt(text: string, max = 240): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return (space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '') + '…'
}

// --- HTML → Lexical -------------------------------------------------------------------------------------------

// The old editor wrote simple, well-formed HTML: top-level p, h1–h3, ul/ol (each li holding p), img; inline strong,
// em, u, a, br. Links were all underlined by the editor; the underline is dropped, as is bold inside headings.

type LexicalNode = { type: string; version: number; [key: string]: unknown }
type Dom = {
  nodeType: number
  nodeName: string
  textContent: string | null
  childNodes: ArrayLike<Dom>
  getAttribute?: (name: string) => string | null
}

const BOLD = 1
const ITALIC = 2
const UNDERLINE = 8
const base = { direction: 'ltr', format: '', indent: 0, version: 1 } as const
const nodeId = () => crypto.randomBytes(12).toString('hex')
const children = (node: Dom): Dom[] => Array.from(node.childNodes)
const attr = (node: Dom, name: string) => node.getAttribute?.(name)?.trim() ?? ''

const textNode = (text: string, format: number): LexicalNode => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const linebreak = (): LexicalNode => ({ type: 'linebreak', version: 1 })
const paragraph = (nodes: LexicalNode[]): LexicalNode => ({
  type: 'paragraph',
  ...base,
  textFormat: 0,
  textStyle: '',
  children: nodes,
})

type Converter = {
  mediaFor: (src: string) => string | undefined
  warn: (message: string) => void
}

type InlineContext = { format: number; inLink: boolean; inHeading: boolean }

function inline(node: Dom, ctx: InlineContext, out: LexicalNode[], cv: Converter): void {
  if (node.nodeType === 3) {
    const text = (node.textContent ?? '').replace(/[\s ]+/g, ' ')
    if (text) out.push(textNode(text, ctx.format))
    return
  }
  if (node.nodeType !== 1) return
  const tag = node.nodeName
  const into = (next: Partial<InlineContext>) => {
    for (const child of children(node)) inline(child, { ...ctx, ...next }, out, cv)
  }
  switch (tag) {
    case 'BR':
      out.push(ctx.inHeading ? textNode(' ', ctx.format) : linebreak())
      return
    case 'STRONG':
    case 'B':
      return into({ format: ctx.inHeading ? ctx.format : ctx.format | BOLD })
    case 'EM':
    case 'I':
      return into({ format: ctx.format | ITALIC })
    case 'U':
      return into({ format: ctx.inLink ? ctx.format : ctx.format | UNDERLINE })
    case 'A': {
      const url = attr(node, 'href').replace(/ /g, '%20')
      if (ctx.inLink || !url || !validateUrl(url)) {
        if (url && !ctx.inLink) cv.warn(`link dropped, its URL is not valid: ${url}`)
        return into({})
      }
      const linkChildren: LexicalNode[] = []
      for (const child of children(node))
        inline(child, { ...ctx, inLink: true, format: ctx.format & ~UNDERLINE }, linkChildren, cv)
      const content = tidy(linkChildren, false)
      if (!content.length) return
      out.push({
        type: 'link',
        version: 3,
        id: nodeId(),
        direction: 'ltr',
        format: '',
        indent: 0,
        fields: { linkType: 'custom', url, newTab: attr(node, 'target') === '_blank' },
        children: content,
      })
      return
    }
    case 'IMG':
      cv.warn(`image inside text dropped: ${attr(node, 'src')}`)
      return
    default:
      return into({})
  }
}

// Merges neighbouring text of the same format and collapses spaces; with `trim`, also strips leading and trailing
// whitespace and line breaks, as a block's edges should have none.
function tidy(nodes: LexicalNode[], trim = true): LexicalNode[] {
  const merged: LexicalNode[] = []
  for (const node of nodes) {
    const last = merged[merged.length - 1]
    if (node.type === 'text' && last?.type === 'text' && last.format === node.format) {
      last.text = `${last.text}${node.text}`.replace(/ {2,}/g, ' ')
    } else merged.push({ ...node })
  }
  if (!trim) return merged
  const blank = (n: LexicalNode | undefined) =>
    n && (n.type === 'linebreak' || (n.type === 'text' && !String(n.text).trim()))
  while (blank(merged[0])) merged.shift()
  while (blank(merged[merged.length - 1])) merged.pop()
  // A line break swallows the spaces next to it.
  merged.forEach((node, i) => {
    if (node.type !== 'text') return
    if (i === 0 || merged[i - 1].type === 'linebreak') node.text = String(node.text).trimStart()
    if (i === merged.length - 1 || merged[i + 1].type === 'linebreak') node.text = String(node.text).trimEnd()
  })
  return merged.filter((node) => node.type !== 'text' || node.text)
}

const inlineOf = (nodes: Dom[], cv: Converter, inHeading = false): LexicalNode[] => {
  const out: LexicalNode[] = []
  for (const node of nodes) inline(node, { format: 0, inLink: false, inHeading }, out, cv)
  return tidy(out)
}

function listItem(li: Dom, value: number, cv: Converter): LexicalNode {
  // Each li holds one or more p; several are joined with line breaks.
  const parts: LexicalNode[][] = []
  let loose: Dom[] = []
  const flush = () => {
    if (loose.length) parts.push(inlineOf(loose, cv))
    loose = []
  }
  for (const child of children(li)) {
    if (child.nodeName === 'P') {
      flush()
      parts.push(inlineOf(children(child), cv))
    } else if (child.nodeName === 'UL' || child.nodeName === 'OL') {
      flush()
      cv.warn('nested list flattened into its item')
      for (const nested of children(child)) parts.push(inlineOf(children(nested), cv))
    } else loose.push(child)
  }
  flush()
  const content = parts.filter((p) => p.length).flatMap((p, i) => (i ? [linebreak(), ...p] : p))
  return { type: 'listitem', value, ...base, children: content }
}

function blocks(nodes: Dom[], cv: Converter): LexicalNode[] {
  const out: LexicalNode[] = []
  let loose: Dom[] = []
  const flush = () => {
    const content = inlineOf(loose, cv)
    if (content.length) out.push(paragraph(content))
    loose = []
  }
  for (const node of nodes) {
    switch (node.nodeName) {
      case 'P': {
        flush()
        const content = inlineOf(children(node), cv)
        if (content.length) out.push(paragraph(content))
        break
      }
      case 'H1':
      case 'H2':
      case 'H3':
      case 'H4':
      case 'H5':
      case 'H6': {
        flush()
        const level = Math.min(Math.max(Number(node.nodeName[1]), 2), 4)
        const content = inlineOf(children(node), cv, true)
        if (content.length) out.push({ type: 'heading', tag: `h${level}`, ...base, children: content })
        break
      }
      case 'UL':
      case 'OL': {
        flush()
        const ordered = node.nodeName === 'OL'
        const start = ordered ? Number(attr(node, 'start')) || 1 : 1
        const items = children(node)
          .filter((child) => child.nodeName === 'LI')
          .map((li, i) => listItem(li, start + i, cv))
          .filter((item) => (item.children as LexicalNode[]).length)
        if (items.length) {
          out.push({
            type: 'list',
            listType: ordered ? 'number' : 'bullet',
            tag: ordered ? 'ol' : 'ul',
            start,
            ...base,
            children: items,
          })
        }
        break
      }
      case 'IMG': {
        flush()
        // No id: the image is gone from the old storage (the import's report lists it).
        const value = cv.mediaFor(attr(node, 'src'))
        if (value)
          out.push({ type: 'upload', version: 3, format: '', id: nodeId(), fields: {}, relationTo: 'media', value })
        break
      }
      case 'BLOCKQUOTE': {
        flush()
        const content = inlineOf(children(node), cv)
        if (content.length) out.push({ type: 'quote', ...base, children: content })
        break
      }
      case 'DIV':
      case 'SECTION':
        flush()
        out.push(...blocks(children(node), cv))
        break
      case 'HR':
        flush()
        break
      default:
        loose.push(node)
    }
  }
  flush()
  return out
}

// --- Images ---------------------------------------------------------------------------------------------------

const MAX_WIDTH = 2400
const MAX_BYTES = 5_000_000
const FORMATS: Record<string, { mimetype: string; ext: string }> = {
  jpeg: { mimetype: 'image/jpeg', ext: 'jpg' },
  png: { mimetype: 'image/png', ext: 'png' },
  webp: { mimetype: 'image/webp', ext: 'webp' },
  gif: { mimetype: 'image/gif', ext: 'gif' },
}

// The old file name without its extension, e.g. `legacy-1774567611983-ablm7kuzfuf`: the key for reusing an upload.
const stemFor = (url: string) =>
  `legacy-${slugify(path.basename(new URL(url).pathname).replace(/\.[^.]+$/, '')) || crypto.createHash('sha1').update(url).digest('hex').slice(0, 16)}`

// A 4xx answer (other than 408 and 429) means the file is gone from the old storage: null, and the post is imported
// without it. Anything else is retried, then fails the post, so a run with network trouble can be repeated.
const gone = (status: number) => status >= 400 && status < 500 && status !== 408 && status !== 429

async function download(url: string, method: 'GET' | 'HEAD' = 'GET'): Promise<Buffer | null> {
  let lastError: unknown
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { method, signal: AbortSignal.timeout(60_000) })
      if (gone(res.status)) return null
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return Buffer.from(method === 'HEAD' ? new ArrayBuffer(0) : await res.arrayBuffer())
    } catch (error) {
      lastError = error
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 2000))
    }
  }
  throw new Error(`Could not download ${url}: ${lastError instanceof Error ? lastError.message : lastError}`)
}

// The file's real type decides (the old storage served some .jpg files as PNG). Large images and anything not in
// the Media collection's list (AVIF and HEIF) are scaled to MAX_WIDTH and stored as WebP.
async function prepareImage(data: Buffer): Promise<{ data: Buffer; mimetype: string; ext: string }> {
  const meta = await sharp(data).metadata()
  const known = FORMATS[meta.format ?? '']
  if (known && (meta.width ?? 0) <= MAX_WIDTH && data.length <= MAX_BYTES) return { data, ...known }
  if (meta.format === 'gif' && data.length <= MAX_BYTES) return { data, ...FORMATS.gif }
  const webp = await sharp(data)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()
  return { data: webp, ...FORMATS.webp }
}

// --- The import -----------------------------------------------------------------------------------------------

type Options = { dir: string; dryRun: boolean; only?: string; author?: string }

function parseArgs(argv: string[]): Options {
  const options: Options = { dir: DEFAULT_DIR, dryRun: true }
  for (const arg of argv) {
    if (arg === 'import') options.dryRun = false
    else if (arg.startsWith('only=')) options.only = arg.slice('only='.length)
    else if (arg.startsWith('author=')) options.author = arg.slice('author='.length)
    else if (arg.startsWith('dir=')) options.dir = arg.slice('dir='.length)
    else throw new Error(`Unknown argument "${arg}". Use: import, only=<slug>, author=<email>, dir=<path>`)
  }
  return options
}

type Planned = {
  legacy: LegacyPost
  slug: string
  previousSlugs: string[]
  category: string
  excerpt: string
  publishedAt?: string
  images: string[]
  notes: string[]
}

async function importLegacyBlog(payload: Payload, options: Options): Promise<boolean> {
  const window = new Window({ settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true } })
  const parse = (html: string): Dom[] => {
    const template = window.document.createElement('template')
    template.innerHTML = html
    return Array.from(template.content.childNodes) as unknown as Dom[]
  }

  try {
    let legacy = readExport(options.dir)
    if (options.only) legacy = legacy.filter((post) => post.slug === options.only)
    if (!legacy.length)
      throw new Error(
        options.only ? `No post with the slug "${options.only}" in the export` : 'The export has no posts',
      )

    const { docs: categories } = await payload.find({ collection: 'categories', limit: 0, pagination: false, depth: 0 })
    const categoryId = new Map(categories.map((c) => [c.slug, c.id]))
    for (const slug of [...CATEGORY_RULES.map(([, s]) => s), DEFAULT_CATEGORY, ...Object.values(CATEGORY_OVERRIDES)]) {
      if (!categoryId.has(slug)) throw new Error(`Category "${slug}" is missing. Run the migrations first.`)
    }

    let author: string | undefined
    if (options.author) {
      const { docs } = await payload.find({
        collection: 'users',
        where: { email: { equals: options.author.toLowerCase() } },
        limit: 1,
        depth: 0,
      })
      if (!docs[0]) throw new Error(`No CMS user with the email ${options.author}`)
      author = docs[0].id
    }

    // Plan every post first, so the dry run reports the same thing the import does.
    const planned: Planned[] = legacy.map((post) => {
      const notes: string[] = []
      const slug = capSlug(slugify(post.slug || post.title))
      const previousSlugs = post.slug && post.slug !== slug ? [post.slug] : []
      if (previousSlugs.length) notes.push(`slug "${post.slug}" cleaned to "${slug}" (the old one redirects)`)
      if (post.status !== 'published') notes.push(`status "${post.status}" in the export: imported as a draft`)
      const publishedAt = parseTimestamp(post.published_at)
      if (post.status === 'published' && !publishedAt) notes.push('no publish date: it will be stamped with today')
      const firstParagraph = parse(JSON.parse(post.content).body ?? '').find(
        (n) => n.nodeName === 'P' && n.textContent?.trim(),
      )
      const source = post.excerpt.trim() || post.meta_description.trim() || firstParagraph?.textContent || post.title
      const excerpt = fitExcerpt(source)
      if (!post.excerpt.trim()) notes.push('no excerpt: made from the meta description or first paragraph')
      else if (excerpt !== source.replace(/\s+/g, ' ').trim())
        notes.push(`excerpt shortened from ${source.length} to 240 characters`)
      if (post.subtitle.trim()) notes.push(`subtitle not imported (no such field): "${post.subtitle.trim()}"`)
      if (post.is_gated === 'true') notes.push('was gated: imported as a normal public post')
      const body: string = JSON.parse(post.content).body ?? ''
      const images = [
        ...new Set(
          [
            post.featured_image_url,
            post.social_image_url,
            ...[...body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]),
          ].filter(Boolean),
        ),
      ]
      return { legacy: post, slug, previousSlugs, category: categoryFor(post), excerpt, publishedAt, images, notes }
    })

    const slugs = planned.flatMap((p) => [p.slug, ...p.previousSlugs])
    const { docs: existing } = await payload.find({
      collection: 'posts',
      where: { or: [{ slug: { in: slugs } }, { previousSlugs: { in: slugs } }] },
      limit: 0,
      pagination: false,
      depth: 0,
      draft: true,
    })
    const taken = new Set(existing.flatMap((doc) => [doc.slug, ...(doc.previousSlugs ?? [])]))

    const titles = new Map<string, string[]>()
    for (const p of planned)
      titles.set(p.legacy.title.trim().toLowerCase(), [
        ...(titles.get(p.legacy.title.trim().toLowerCase()) ?? []),
        p.slug,
      ])
    for (const p of planned) {
      const same = titles.get(p.legacy.title.trim().toLowerCase())!
      if (same.length > 1) p.notes.push(`same title as ${same.filter((s) => s !== p.slug).join(', ')}`)
    }

    // Image URL → media id, or null when the old storage no longer has the file. A dry run only checks the URL.
    const media = new Map<string, string | null>()
    async function upload(url: string, alt: string): Promise<string | null> {
      const known = media.get(url)
      if (known !== undefined) return known
      if (options.dryRun) {
        const found = (await download(url, 'HEAD')) ? 'dry-run' : null
        media.set(url, found)
        return found
      }
      const stem = stemFor(url)
      const { docs } = await payload.find({
        collection: 'media',
        where: { filename: { contains: stem } },
        limit: 10,
        depth: 0,
      })
      let id = docs.find((doc) => doc.filename?.startsWith(`${stem}.`))?.id
      if (!id) {
        const original = await download(url)
        if (!original) {
          media.set(url, null)
          return null
        }
        const file = await prepareImage(original)
        const doc = await payload.create({
          collection: 'media',
          data: { alt, ...(author ? { createdBy: author } : {}) },
          file: { data: file.data, mimetype: file.mimetype, name: `${stem}.${file.ext}`, size: file.data.length },
          context,
        })
        id = doc.id
      }
      media.set(url, id)
      return id
    }

    const counts = { imported: 0, skipped: 0, failed: 0 }
    const byCategory = new Map<string, number>()
    for (const [n, p] of planned.entries()) {
      const label = `[${n + 1}/${planned.length}] ${p.slug}`
      if (taken.has(p.slug) || p.previousSlugs.some((s) => taken.has(s))) {
        counts.skipped++
        console.log(`${label}  skipped: a post already uses this slug`)
        continue
      }
      byCategory.set(p.category, (byCategory.get(p.category) ?? 0) + 1)
      try {
        const title = p.legacy.title.trim()
        const html: string = JSON.parse(p.legacy.content).body ?? ''
        const cover = p.legacy.featured_image_url || undefined
        const ids = new Map<string, string>()
        for (const url of p.images) {
          const id = await upload(url, title)
          if (id) ids.set(url, id)
          else p.notes.push(`image missing from the old storage, left out: ${url}`)
        }

        const warnings = new Set<string>()
        let nodes = parse(html)
        // Two posts open with their cover image; the article page already shows the cover above the body.
        const first = nodes.find((node) => node.nodeType === 1 || node.textContent?.trim())
        if (cover && first?.nodeName === 'IMG' && attr(first, 'src') === cover)
          nodes = nodes.filter((node) => node !== first)
        const body = blocks(nodes, {
          mediaFor: (src) => ids.get(src),
          warn: (message) => warnings.add(message),
        })
        p.notes.push(...warnings)

        const published = p.legacy.status === 'published'
        const data = {
          title,
          slug: p.slug,
          previousSlugs: p.previousSlugs,
          excerpt: p.excerpt,
          category: categoryId.get(p.category)!,
          body: { root: { type: 'root', ...base, children: body } } as never,
          coverImage: cover ? ids.get(cover) : undefined,
          publishedAt: p.publishedAt,
          seo: {
            metaTitle: p.legacy.seo_title.trim() || undefined,
            metaDescription: p.legacy.meta_description.trim() || undefined,
            ogImage: p.legacy.social_image_url ? ids.get(p.legacy.social_image_url) : undefined,
          },
          featured: false,
          reviewStatus: 'draft' as const,
          ...(author ? { createdBy: author, updatedBy: author } : {}),
        }
        if (!options.dryRun) {
          // Two calls because Payload's types only accept `draft` as the literal `true`.
          if (published) await payload.create({ collection: 'posts', data: { ...data, _status: 'published' }, context })
          else await payload.create({ collection: 'posts', draft: true, data: { ...data, _status: 'draft' }, context })
        }
        counts.imported++
        console.log(
          `${label}  ${options.dryRun ? 'ok' : 'imported'}  (${p.category}, ${body.length} blocks, ${p.images.length} images)`,
        )
      } catch (error) {
        counts.failed++
        const details = (error as { data?: { errors?: { message: string; path?: string }[] } }).data?.errors
        const message = details?.length
          ? details.map((e) => `${e.path ?? ''} ${e.message}`.trim()).join('; ')
          : error instanceof Error
            ? error.message
            : String(error)
        console.log(`${label}  FAILED: ${message}`)
      }
      for (const note of p.notes) console.log(`    - ${note}`)
    }

    const verb = options.dryRun ? 'would import' : 'imported'
    console.log(
      `\n${options.dryRun ? 'Dry run: nothing was written. ' : ''}${counts.imported} ${verb}, ${counts.skipped} skipped (already there), ${counts.failed} failed.`,
    )
    console.log('Categories:', [...byCategory].map(([slug, n]) => `${slug} ${n}`).join(', '))
    if (!options.dryRun) console.log(`Images uploaded or reused: ${media.size}.`)
    if (!options.dryRun && counts.imported)
      console.log('\nThe blog shows the imported posts within a minute, once its cache expires.')
    if (counts.failed) console.log('Fix the failures and run the import again: posts already imported are skipped.')
    return counts.failed === 0
  } finally {
    await window.happyDOM.close()
  }
}

// `payload run` imports this file and exits as soon as the import settles, hence the top-level await.
let options: Options
try {
  options = parseArgs(process.argv.slice(2))
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
// Images go to R2 only when all five R2_* variables are set (cms/storage.ts); otherwise to ./media, which in the
// production container is lost on the next deploy, while the posts would keep pointing at it. So in production
// both modes stop here without them, and every run says where the images go.
const R2_VARS = ['R2_BUCKET', 'R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_PUBLIC_URL']
const missingR2 = R2_VARS.filter((key) => !process.env[key])
if (missingR2.length && process.env.NODE_ENV === 'production') {
  console.error(`R2 is not configured (missing ${missingR2.join(', ')}): images would be lost. Nothing was done.`)
  process.exit(1)
}
console.log(
  missingR2.length
    ? 'Images go to local ./media (R2 is not configured).'
    : `Images go to R2: bucket ${process.env.R2_BUCKET}, served from ${process.env.R2_PUBLIC_URL}.`,
)
const { default: config } = await import('@payload-config')
const payload = await getPayload({ config })
let ok = false
try {
  ok = await importLegacyBlog(payload, options)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
} finally {
  await payload.destroy()
}
if (!ok) process.exit(1)
