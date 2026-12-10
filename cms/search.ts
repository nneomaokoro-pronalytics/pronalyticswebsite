import type { Where } from 'payload'

/** The `?page=` value as a page number: a whole number of 1 or more, otherwise 1. */
export function parsePage(raw: string | string[] | undefined): number {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) return 1
  const n = Number(raw)
  return Number.isSafeInteger(n) && n >= 1 ? n : 1
}

const MAX_QUERY = 100

// Payload's postgres adapter wraps a `like` value in % and splits it on spaces, without escaping anything, so a
// raw % or _ would act as a wildcard. Postgres treats backslash as the LIKE escape character.
const escapeLike = (s: string) => s.replace(/[\\%_]/g, '\\$&')

/** The `where` for the blog search box: title, excerpt, category name or tag name containing the text. */
export function buildSearchWhere(q: string): Where {
  const text = q.trim().slice(0, MAX_QUERY)
  if (!text) return {}
  const like = escapeLike(text)
  return {
    or: [{ title: { like } }, { excerpt: { like } }, { 'category.name': { like } }, { 'tags.name': { like } }],
  }
}

/** Page links to show: the ends and a window around the current page, with '…' for gaps. */
export function pageRange(current: number, total: number): (number | '…')[] {
  if (total <= 1) return [1]
  const pages = new Set<number>([1, total])
  // Near an end the window widens so the pager keeps a similar length.
  const start = current <= 3 ? 1 : current >= total - 2 ? total - 2 : current - 1
  const end = current <= 3 ? Math.min(3, total) : current >= total - 2 ? total : current + 1
  for (let p = Math.max(1, start); p <= Math.min(total, end); p++) pages.add(p)
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    const gap = i > 0 ? p - sorted[i - 1] : 1
    // Right after page 1, a one-page gap shows that page ((4, 7) reads 1 2 3 4 5 … 7); elsewhere '…' stands for it.
    if (gap === 2 && sorted[i - 1] === 1) out.push(2)
    else if (gap >= 2) out.push('…')
    out.push(p)
  })
  return out
}
