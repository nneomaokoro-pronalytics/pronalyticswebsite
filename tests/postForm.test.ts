import { describe, expect, test } from 'vitest'

import { contextFields } from '@/components/forms/post-form'

describe('contextFields', () => {
  test('the path and each utm value present, in a fixed order, and nothing else', () => {
    expect(contextFields('https://pronalytics.ng/nrs-e-invoicing?utm_source=li&utm_campaign=nrs&x=1')).toEqual([
      ['source_path', '/nrs-e-invoicing'],
      ['utm_source', 'li'],
      ['utm_campaign', 'nrs'],
    ])
  })
  test('no query string gives only the path', () => {
    expect(contextFields('https://pronalytics.ng/contact')).toEqual([['source_path', '/contact']])
  })
})
