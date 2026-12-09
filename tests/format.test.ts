import { expect, test } from 'vitest'

import { formatDate } from '@/cms/format'

test('formats in Africa/Lagos', () => {
  expect(formatDate('2026-11-28T22:30:00Z')).toBe('28 Nov 2026')
  expect(formatDate('2026-11-28T23:30:00Z')).toBe('29 Nov 2026')
})
