import { describe, expect, test } from 'vitest'

import { readingTime } from '@/cms/readingTime'

import { richText } from './helpers'

const words = (n: number) => Array(n).fill('word').join(' ')

describe('readingTime', () => {
  test('null gives 1', () => {
    expect(readingTime(null)).toBe(1)
    expect(readingTime(undefined)).toBe(1)
  })

  test('an empty root gives 1', () => {
    expect(readingTime(richText() as never)).toBe(1)
  })

  test('220 words give 1 and 221 words give 2', () => {
    expect(readingTime(richText(words(220)) as never)).toBe(1)
    expect(readingTime(richText(words(221)) as never)).toBe(2)
  })

  test('words split over paragraphs are counted separately', () => {
    expect(readingTime(richText(words(110), words(111)) as never)).toBe(2)
  })

  // 199 + the title's 2 + the content's 19 = 220 words; one more tips it over.
  test('words inside a callout block are counted', () => {
    const body = richText(words(199)) as unknown as { root: { children: unknown[] } }
    body.root.children.push({
      type: 'block',
      version: 2,
      format: '',
      fields: { id: 'x', blockType: 'callout', tone: 'note', title: 'Two words', content: richText(words(19)) },
    })
    expect(readingTime(body as never)).toBe(1)
    ;(body.root.children[1] as { fields: { content: unknown } }).fields.content = richText(words(20))
    expect(readingTime(body as never)).toBe(2)
  })
})
