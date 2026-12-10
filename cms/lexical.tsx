import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'
import { sanitizeUrl } from 'payload/shared'

import type { CalloutBlock, Media } from '@/payload-types'

type UploadNode = { value?: unknown }
type CalloutNode = { fields: CalloutBlock }
type LinkDoc = { relationTo?: string; value?: unknown }

const TONES: CalloutBlock['tone'][] = ['deadline', 'action', 'note']

// An internal link points at a post. Only a published target gets its URL: a draft's slug is unpublished
// information, and unpopulated or deleted targets have no slug. Everything else goes to the blog.
const internalDocToHref = ({ linkNode }: { linkNode: { fields: { doc?: LinkDoc | null } } }) => {
  const value = linkNode.fields.doc?.value
  if (!value || typeof value !== 'object') return '/blog'
  const { slug, _status } = value as { slug?: unknown; _status?: unknown }
  return _status === 'published' && typeof slug === 'string' && slug ? `/blog/${encodeURIComponent(slug)}` : '/blog'
}

// Payload's link converters put the stored URL straight into href. React 19 neutralises `javascript:` only, so
// every custom URL goes through Payload's own allow-list first (http, https, mailto, tel, relative, fragment;
// anything else becomes `#`).
type LinkArgs = { node: { fields: { url?: string } } }
type LinkRender = (args: LinkArgs) => React.ReactNode
const payloadLinks = LinkJSXConverter({ internalDocToHref: internalDocToHref as never }) as Record<
  'link' | 'autolink',
  LinkRender
>
const safe =
  (render: LinkRender): LinkRender =>
  (args) =>
    render({
      ...args,
      node: { ...args.node, fields: { ...args.node.fields, url: sanitizeUrl(args.node.fields.url ?? '') } },
    })

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: safe(payloadLinks.link) as never,
  autolink: safe(payloadLinks.autolink) as never,
  // A deleted upload comes back as a bare id (or nothing), not a document: render nothing.
  upload: ({ node }: { node: UploadNode }) => {
    if (!node.value || typeof node.value !== 'object') return null
    const media = node.value as Media
    const hero = media.sizes?.hero
    // Small images aren't upscaled, so they have no hero size: use the original.
    const sized = Boolean(hero?.url)
    const src = sized ? hero?.url : media.url
    if (!src) return null
    return (
      <figure>
        <img
          src={src}
          alt={media.alt ?? ''}
          width={(sized ? hero?.width : media.width) ?? undefined}
          height={(sized ? hero?.height : media.height) ?? undefined}
          loading="lazy"
        />
        {media.caption && <figcaption>{media.caption}</figcaption>}
      </figure>
    )
  },
  blocks: {
    callout: ({ node }: { node: CalloutNode }) => {
      const { title, content } = node.fields
      const tone = TONES.includes(node.fields.tone) ? node.fields.tone : 'note'
      return (
        <aside className={`callout callout-${tone}`}>
          {title && <p className="callout-title">{title}</p>}
          {content && <RichText data={content as SerializedEditorState} converters={converters} disableContainer />}
        </aside>
      )
    },
  },
})

/** An article body: Payload's Lexical JSX output, with our figures and callouts. */
export function ArticleBody({ data }: { data: SerializedEditorState }) {
  return <RichText data={data} converters={converters} className="article-body" />
}
