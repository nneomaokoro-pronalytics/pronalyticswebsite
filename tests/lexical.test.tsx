import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ArticleBody } from '@/cms/lexical'

const text = (t: string) => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const paragraph = (t: string) => ({
  type: 'paragraph',
  children: [text(t)],
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})
const root = (children: unknown[]) =>
  ({ root: { type: 'root', children, direction: 'ltr', format: '', indent: 0, version: 1 } }) as never

const callout = {
  type: 'block',
  format: '',
  version: 2,
  fields: {
    id: 'c1',
    blockName: '',
    blockType: 'callout',
    tone: 'deadline',
    title: 'File by 21 Jan',
    content: root([paragraph('Late filing attracts a penalty.')]),
  },
}

const upload = (value: unknown) => ({
  type: 'upload',
  relationTo: 'media',
  value,
  fields: null,
  format: '',
  version: 3,
})

const media = {
  id: 7,
  alt: 'A tax form',
  caption: 'The new VAT return',
  url: '/api/media/file/form.png',
  mimeType: 'image/png',
  width: 2400,
  height: 1600,
  sizes: { hero: { url: '/api/media/file/form-1800.webp', width: 1800, height: 1200 } },
}

describe('ArticleBody', () => {
  it('renders headings and callouts, and skips an upload whose media was deleted', () => {
    const data = root([
      paragraph('Opening paragraph.'),
      {
        type: 'heading',
        tag: 'h2',
        children: [text('What changes')],
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
      },
      callout,
      upload(42),
    ])
    let html = ''
    expect(() => {
      html = renderToStaticMarkup(<ArticleBody data={data} />)
    }).not.toThrow()
    expect(html).toContain('<h2')
    expect(html).toContain('class="callout callout-deadline"')
    expect(html).toContain('File by 21 Jan')
    expect(html).toContain('Late filing attracts a penalty.')
    expect(html).not.toContain('<figure')
  })

  it('renders an upload as a figure with the hero size and the caption', () => {
    const html = renderToStaticMarkup(<ArticleBody data={root([upload(media)])} />)
    expect(html).toContain('<figure')
    expect(html).toContain('src="/api/media/file/form-1800.webp"')
    expect(html).toContain('alt="A tax form"')
    expect(html).toContain('width="1800"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('<figcaption>The new VAT return</figcaption>')
  })

  it('falls back to the original upload when there is no hero size', () => {
    const html = renderToStaticMarkup(<ArticleBody data={root([upload({ ...media, caption: null, sizes: {} })])} />)
    expect(html).toContain('src="/api/media/file/form.png"')
    expect(html).toContain('width="2400"')
    expect(html).not.toContain('<figcaption')
  })

  it('omits the callout title when there is none', () => {
    const untitled = { ...callout, fields: { ...callout.fields, tone: 'note', title: null } }
    const html = renderToStaticMarkup(<ArticleBody data={root([untitled])} />)
    expect(html).toContain('class="callout callout-note"')
    expect(html).not.toContain('callout-title')
  })

  const linkNode = (fields: Record<string, unknown>, type = 'link') => ({
    type,
    children: [text('the link')],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 3,
    fields: { newTab: false, ...fields },
  })
  const renderLinks = (...links: unknown[]) =>
    renderToStaticMarkup(<ArticleBody data={root([{ ...paragraph(''), children: links }])} />)

  it('neutralises javascript:, data: and vbscript: URLs in links and autolinks', () => {
    const html = renderLinks(
      linkNode({ linkType: 'custom', url: 'javascript:alert(1)' }),
      linkNode({ linkType: 'custom', url: 'data:text/html,<script>alert(2)</script>' }),
      linkNode({ linkType: 'custom', url: ' VBScript:msgbox(3)' }),
      linkNode({ url: 'data:text/html;base64,PHNjcmlwdD5hbGVydCg0KTwvc2NyaXB0Pg==' }, 'autolink'),
    )
    expect(html).not.toMatch(/alert|msgbox|data:|vbscript/i)
    expect(html.match(/href="#"/g)).toHaveLength(4)
  })

  it('keeps ordinary links', () => {
    const html = renderLinks(
      linkNode({ linkType: 'custom', url: 'https://www.nrs.gov.ng/e-invoicing', newTab: true }),
      linkNode({ linkType: 'custom', url: 'mailto:info@pronalytics.ng' }),
      linkNode({ linkType: 'custom', url: '/contact#message' }),
      linkNode({ url: 'https://example.com/a' }, 'autolink'),
    )
    expect(html).toContain('href="https://www.nrs.gov.ng/e-invoicing" rel="noopener noreferrer" target="_blank"')
    expect(html).toContain('href="mailto:info@pronalytics.ng"')
    expect(html).toContain('href="/contact#message"')
    expect(html).toContain('href="https://example.com/a"')
  })

  it('links internal links to a published post, and never reveals an unpublished one', () => {
    const internal = (value: unknown) => linkNode({ linkType: 'internal', doc: { relationTo: 'posts', value } })
    const html = renderLinks(
      internal({ id: 3, slug: 'vat-guide', _status: 'published' }),
      internal({ id: 4, slug: 'secret-upcoming-post', _status: 'draft' }),
      internal({ id: 5, slug: 'no-status-known' }),
      internal(6),
    )
    expect(html).toContain('href="/blog/vat-guide"')
    expect(html).not.toContain('secret-upcoming-post')
    expect(html).not.toContain('no-status-known')
    expect(html.match(/href="\/blog"/g)).toHaveLength(3)
  })
})
