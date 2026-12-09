import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

const WORDS_PER_MINUTE = 220

type Node = { type?: string; text?: unknown; children?: unknown; fields?: Record<string, unknown> }

// Inline nodes sit inside a line of text, so their text joins their neighbours' without a space.
const INLINE = new Set(['text', 'link', 'autolink'])

function collect(node: unknown, out: string[]): void {
  if (!node || typeof node !== 'object') return
  const n = node as Node
  if (n.type === 'text' && typeof n.text === 'string') {
    out.push(n.text)
    return
  }
  if (Array.isArray(n.children)) for (const child of n.children) collect(child, out)
  // Blocks (the Callout) keep their text in fields: a title and nested editor states.
  if (n.type === 'block' && n.fields) {
    if (typeof n.fields.title === 'string') out.push(` ${n.fields.title} `)
    for (const value of Object.values(n.fields)) {
      if (value && typeof value === 'object' && 'root' in value) collect((value as { root: unknown }).root, out)
    }
  }
  if (!INLINE.has(n.type ?? '')) out.push(' ')
}

// Minutes to read a Lexical body at 220 words a minute; never less than 1.
export function readingTime(body: SerializedEditorState | null | undefined): number {
  if (!body?.root) return 1
  const out: string[] = []
  collect(body.root, out)
  const words = out.join('').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}
