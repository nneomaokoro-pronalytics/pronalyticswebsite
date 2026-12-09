import { expect, test } from 'vitest'

import { getTestPayload, makeUser, resetDb } from './helpers'

test('payload boots against the test database', async () => {
  const payload = await getTestPayload()
  await resetDb(payload)
  const u = await makeUser(payload, 'writer')
  expect(u.email).toMatch(/@pronalytics\.ng$/)
})
