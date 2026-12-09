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

  it('never renders a javascript: link that runs', () => {
    const link = {
      type: 'link',
      children: [text('click')],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 3,
      fields: { linkType: 'custom', newTab: false, url: 'javascript:alert(1)' },
    }
    const html = renderToStaticMarkup(<ArticleBody data={root([{ ...paragraph(''), children: [link] }])} />)
    expect(html).not.toContain('alert(1)')
  })

  it('links internal links to the post', () => {
    const link = {
      type: 'link',
      children: [text('our guide')],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 3,
      fields: {
        linkType: 'internal',
        newTab: false,
        doc: { relationTo: 'posts', value: { id: 3, slug: 'vat-guide' } },
      },
    }
    const para = { ...paragraph(''), children: [link] }
    const html = renderToStaticMarkup(<ArticleBody data={root([para])} />)
    expect(html).toContain('href="/blog/vat-guide"')
  })
})
