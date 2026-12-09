import { describe, expect, test } from 'vitest'

import { slugify } from '@/cms/fields/slug'

describe('slugify', () => {
  test('turns runs of other characters into one hyphen', () => {
    expect(slugify('VAT & Tax')).toBe('vat-tax')
  })
  test('trims leading and trailing hyphens', () => {
    expect(slugify('  NRS—Updates! ')).toBe('nrs-updates')
  })
  test('keeps existing hyphens', () => {
    expect(slugify('E-Invoicing')).toBe('e-invoicing')
  })
})
