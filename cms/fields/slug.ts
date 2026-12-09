import type { TextField } from 'payload'

// Lowercase ASCII; every run of other characters becomes one hyphen; no leading or trailing hyphen.
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Required, unique slug. Filled from `source` when empty; whatever is entered is slugified.
export function slugField(source: string): TextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: { position: 'sidebar', description: 'Used in the URL. Generated from the name or title when left empty.' },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          const raw = typeof value === 'string' && value.trim() ? value : siblingData?.[source]
          return typeof raw === 'string' ? slugify(raw) : value
        },
      ],
    },
  }
}
