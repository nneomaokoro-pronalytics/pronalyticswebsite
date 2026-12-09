import 'dotenv/config'

// Tests never touch the dev database: payload.config.ts reads DATABASE_URL, so point it at the test one.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
