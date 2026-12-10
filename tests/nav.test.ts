import { describe, expect, test } from 'vitest'

import { pageKey } from '@/components/nav'

describe('pageKey', () => {
  test('an article marks the blog entry, as the blog page does', () => {
    expect(pageKey('/blog/nrs-e-invoicing-deadlines')).toBe(pageKey('/blog'))
    expect(pageKey('/blog')).toBe('news')
  })
  test('home and an unknown path', () => {
    expect(pageKey('/')).toBe('home')
    expect(pageKey('/nowhere')).toBe('nowhere')
  })
})
