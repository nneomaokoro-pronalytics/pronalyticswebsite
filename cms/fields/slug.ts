import type { TextField, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

/** Slugs are at most this long. The public reads, the preview route and every slug field share the limit. */
export const SLUG_MAX = 120

/** What a slug looks like: lowercase ASCII letters, digits and hyphens, 1 to SLUG_MAX characters. */
export const SLUG_PATTERN = new RegExp(`^[a-z0-9-]{1,${SLUG_MAX}}$`)

export const isSlug = (value: unknown): value is string => typeof value === 'string' && SLUG_PATTERN.test(value)

export const SLUG_MESSAGE = `Slugs use only lowercase letters, numbers and hyphens, and are at most ${SLUG_MAX} characters.`

export const SLUG_EMPTY_MESSAGE =
  'Type a slug: one could not be made from the name or title. Use lowercase letters, numbers and hyphens.'

// Latin letters that don't decompose into a base letter and a mark.
const LETTERS: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ł: 'l', ı: 'i', þ: 'th' }

// Lowercase ASCII: accents and tone marks are dropped from their letters (ô → o, ọ̀ → o), then every run of other
// characters becomes one hyphen, with no leading or trailing hyphen. Text in a non-Latin script gives ''.
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(/[ßæœøđłıþ]/g, (c) => LETTERS[c])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Shortens a slug to at most `max` characters, cutting at the last hyphen that fits so no word is split. A single
 * word longer than `max` is cut mid-word. Never leaves a trailing hyphen.
 */
export function capSlug(slug: string, max = SLUG_MAX): string {
  if (slug.length <= max) return slug
  const cut = slug.slice(0, max)
  // The next character is a hyphen: `cut` already ends on a word boundary.
  if (slug[max] === '-') return cut.replace(/-+$/, '')
  const lastHyphen = cut.lastIndexOf('-')
  return (lastHyphen > 0 ? cut.slice(0, lastHyphen) : cut).replace(/-+$/, '')
}

/** The default text checks (required and so on), then the slug shape. */
export const validateSlug: TextFieldSingleValidation = (value, options) => {
  // Reached when the slug was left empty and the name or title gave none (it has no Latin letters or digits).
  if (options.required && (value === undefined || value === null || value === '')) return SLUG_EMPTY_MESSAGE
  const base = text(value, options)
  if (base !== true) return base
  if (value === undefined || value === null || value === '') return true
  return isSlug(value) || SLUG_MESSAGE
}

// Required, unique slug. Filled from `source` when empty, and then capped at SLUG_MAX; a typed slug is slugified
// but not shortened, so one over the limit is refused rather than silently changed.
export function slugField(source: string): TextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    validate: validateSlug,
    admin: { position: 'sidebar', description: 'Used in the URL. Generated from the name or title when left empty.' },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const raw = siblingData?.[source]
          return typeof raw === 'string' ? capSlug(slugify(raw)) : value
        },
      ],
    },
  }
}
