import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './cms/collections/Categories'
import { Media } from './cms/collections/Media'
import { Posts } from './cms/collections/Posts'
import { Submissions } from './cms/collections/Submissions'
import { Subscribers } from './cms/collections/Subscribers'
import { Tags } from './cms/collections/Tags'
import { Users } from './cms/collections/Users'
import { jobsConfig } from './cms/jobs'
import { storagePlugins } from './cms/storage'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const serverURL = process.env.NEXT_PUBLIC_SERVER_URL

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    components: {
      beforeDashboard: ['/cms/admin/AwaitingReview#AwaitingReview', '/cms/admin/NewSubmissions#NewSubmissions'],
    },
    // Dates in the admin, the schedule-publish picker included, are entered and shown in Lagos time.
    timezones: {
      supportedTimezones: [{ label: 'Lagos (WAT)', value: 'Africa/Lagos' }],
      defaultTimezone: 'Africa/Lagos',
    },
  },
  // Posts last: tests/helpers.ts resetDb deletes in reverse order, and posts reference the others.
  collections: [Users, Media, Categories, Tags, Submissions, Subscribers, Posts],
  editor: lexicalEditor(),
  jobs: jobsConfig,
  plugins: [...storagePlugins()],
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL,
  // Cookies are only accepted from, and cross-origin requests only allowed for, the site's own origin.
  ...(serverURL ? { cors: [serverURL], csrf: [serverURL] } : {}),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    // UUIDv7 keys: they don't reveal how many rows exist or let anyone guess the next one, and they still sort
    // by creation time, which keeps the primary-key indexes compact.
    idType: 'uuidv7',
    // Dev and tests sync the schema directly; production runs the committed migrations.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: 'migrations',
  }),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  sharp,
  // Uploads over 20 MB are refused (413) before sharp sees them. next.config.ts lets bodies this size through the proxy.
  upload: { limits: { fileSize: 20_000_000 } },
})
