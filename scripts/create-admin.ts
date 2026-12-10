import crypto from 'crypto'
import { realpathSync } from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import { issueAccessLink } from '@/cms/endpoints/accessLink'

// Creates the first admin and returns an invite link for them. Refuses once any admin exists, so it cannot be
// used to add admins later (admins invite people from /admin).
export async function createAdmin(payload: Payload, email: string, name: string): Promise<string> {
  const { totalDocs } = await payload.count({ collection: 'users', where: { role: { equals: 'admin' } } })
  if (totalDocs > 0) throw new Error('An admin already exists')

  const user = await payload.create({
    collection: 'users',
    // A random password nobody knows: the admin sets their own through the invite link.
    data: { email, name, role: 'admin', active: true, password: crypto.randomBytes(32).toString('base64url') },
    // There is no logged-in user here; the users beforeOperation hook allows this create only with the flag.
    context: { bootstrap: true },
  })
  return (await issueAccessLink(payload, user)).url
}

// CLI: `bun run cms:create-admin <email> "<name>"`, i.e. `payload run scripts/create-admin.ts <email> "<name>"`.
// `payload run` imports this file with process.argv[1] set to Payload's own bin, then calls process.exit as soon
// as the import settles, hence the top-level await. Importing the module anywhere else (tests) does nothing.
function isRunByPayloadBin(): boolean {
  try {
    return realpathSync(process.argv[1] ?? '').endsWith(path.join('node_modules', 'payload', 'bin.js'))
  } catch {
    return false
  }
}

if (isRunByPayloadBin() && !process.env.VITEST) {
  const [email, name] = process.argv.slice(2)
  if (!email || !name) {
    console.error('Usage: bun run cms:create-admin <email> "<name>"')
    process.exit(1)
  }
  const { default: config } = await import('@payload-config')
  const payload = await getPayload({ config })
  let failed = false
  try {
    const url = await createAdmin(payload, email, name)
    console.log(`Admin ${email} created. Send them this invite link (it expires in 48 hours):\n${url}`)
  } catch (error) {
    failed = true
    const details = (error as { data?: { errors?: { message: string }[] } }).data?.errors?.map((e) => e.message)
    console.error(details?.length ? details.join('\n') : error instanceof Error ? error.message : error)
  } finally {
    await payload.destroy()
  }
  // `payload run` exits with 0 once this import settles, so a failure has to exit here.
  if (failed) process.exit(1)
}
