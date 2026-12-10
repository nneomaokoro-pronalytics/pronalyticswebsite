import { expect, test } from 'vitest'

import { getTestPayload, makeUser, resetDb, testDatabaseName } from './helpers'

test('payload boots against the test database', async () => {
  const payload = await getTestPayload()
  await resetDb(payload)
  const u = await makeUser(payload, 'writer')
  expect(u.email).toMatch(/@pronalytics\.ng$/)
})

test('the guard reads the database name, so only a *_test database passes', () => {
  expect(testDatabaseName('postgres://u:p@localhost:5432/pronalytics_cms_test')).toBe('pronalytics_cms_test')
  expect(testDatabaseName('postgres://u:p@localhost:5432/pronalytics_cms_dev?sslmode=disable')).toBe(
    'pronalytics_cms_dev',
  )
  expect(testDatabaseName('not a url')).toBe('')
})
