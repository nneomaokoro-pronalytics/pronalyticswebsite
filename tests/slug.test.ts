import { describe, expect, test } from 'vitest'

import { capSlug, isSlug, slugify, SLUG_MAX } from '@/cms/fields/slug'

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
  test('drops accents and tone marks from letters instead of cutting the letter out', () => {
    expect(slugify("Côte d'Ivoire e-invoicing")).toBe('cote-d-ivoire-e-invoicing')
    expect(slugify('Ọ̀rọ̀ ajé')).toBe('oro-aje')
    expect(slugify('Ẹ̀kọ́ owó-orí')).toBe('eko-owo-ori')
    expect(slugify('Straße Æther Øre')).toBe('strasse-aether-ore')
  })
  test('text in a non-Latin script gives an empty slug', () => {
    expect(slugify('ضريبة')).toBe('')
  })
})

describe('capSlug', () => {
  test('leaves a short slug alone', () => {
    expect(capSlug('vat-news', 120)).toBe('vat-news')
  })
  test('cuts at the last hyphen that fits, never mid-word, with no trailing hyphen', () => {
    expect(capSlug('alpha-beta-gamma', 12)).toBe('alpha-beta')
    expect(capSlug('alpha-beta-gamma', 10)).toBe('alpha-beta')
    expect(capSlug('alpha-beta-gamma', 11)).toBe('alpha-beta')
  })
  test('a single word longer than the cap is cut mid-word', () => {
    expect(capSlug('x'.repeat(130), 120)).toBe('x'.repeat(120))
  })
  test('a long title gives a valid slug of at most SLUG_MAX characters', () => {
    const slug = capSlug(slugify('Nigeria’s NRS e-invoicing mandate: what large taxpayers must do '.repeat(3)))
    expect(slug.length).toBeLessThanOrEqual(SLUG_MAX)
    expect(isSlug(slug)).toBe(true)
    expect(slug.endsWith('-')).toBe(false)
  })
})

describe('isSlug', () => {
  test('accepts 1 to 120 lowercase letters, digits and hyphens only', () => {
    expect(isSlug('a')).toBe(true)
    expect(isSlug('x'.repeat(120))).toBe(true)
    for (const bad of ['', 'x'.repeat(121), 'Has-Caps', 'a/b', 'a b', '..', null, 3]) expect(isSlug(bad)).toBe(false)
  })
})
