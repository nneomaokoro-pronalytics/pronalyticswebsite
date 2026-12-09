import { describe, expect, test } from 'vitest'

import { buildSearchWhere, pageRange, parsePage } from '@/cms/search'

describe('parsePage', () => {
  test('a whole number of 1 or more is kept', () => {
    expect(parsePage('2')).toBe(2)
    expect(parsePage('1')).toBe(1)
  })
  test.each(['abc', '0', '-3', '1.5', '', '1e3', '99999999999999999999'])('%j gives 1', (raw) => {
    expect(parsePage(raw)).toBe(1)
  })
  test('an array or nothing gives 1', () => {
    expect(parsePage(['2', '3'])).toBe(1)
    expect(parsePage(undefined)).toBe(1)
  })
})

describe('buildSearchWhere', () => {
  test('empty input matches everything', () => {
    expect(buildSearchWhere('')).toEqual({})
    expect(buildSearchWhere('   ')).toEqual({})
  })
  test('searches title, excerpt, category name and tag name', () => {
    const where = buildSearchWhere('vat')
    expect(where).toEqual({
      or: [
        { title: { like: 'vat' } },
        { excerpt: { like: 'vat' } },
        { 'category.name': { like: 'vat' } },
        { 'tags.name': { like: 'vat' } },
      ],
    })
  })
  test('%, _ and backslash are escaped so they match literally', () => {
    const where = buildSearchWhere('50%_off') as { or: { title?: { like: string } }[] }
    expect(where.or[0].title?.like).toContain('50\\%\\_off')
    const slash = buildSearchWhere('a\\b') as { or: { title?: { like: string } }[] }
    expect(slash.or[0].title?.like).toBe('a\\\\b')
  })
  test('is cut to 100 characters', () => {
    const where = buildSearchWhere('x'.repeat(500)) as { or: { title?: { like: string } }[] }
    expect(where.or[0].title?.like).toHaveLength(100)
  })
})

describe('pageRange', () => {
  test.each([
    [1, 1, [1]],
    [1, 34, [1, 2, 3, '…', 34]],
    [17, 34, [1, '…', 16, 17, 18, '…', 34]],
    [34, 34, [1, '…', 32, 33, 34]],
    [4, 7, [1, 2, 3, 4, 5, '…', 7]],
  ])('(%i, %i)', (current, total, expected) => {
    expect(pageRange(current, total)).toEqual(expected)
  })
})
