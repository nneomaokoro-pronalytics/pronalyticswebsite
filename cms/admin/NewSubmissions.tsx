import Link from 'next/link'
import type { Payload, ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import type { User } from '@/payload-types'

import { hasRole } from '../access/roles'

/**
 * How many submissions are still `new`, or null when the user may not see them (anyone but an editor or admin). The
 * count is read with the user's own access, so the collection's read rule stays the single gate.
 */
export async function countNewSubmissions(payload: Payload, user: User | null | undefined): Promise<number | null> {
  if (!hasRole(user ?? undefined, 'editor', 'admin')) return null
  const { totalDocs } = await payload.count({
    collection: 'submissions',
    where: { status: { equals: 'new' } },
    overrideAccess: false,
    user,
  })
  return totalDocs
}

/**
 * Dashboard panel (admin.components.beforeDashboard): form submissions nobody has picked up yet. Editors and admins
 * only.
 */
export async function NewSubmissions({ payload, user }: ServerProps) {
  const count = await countNewSubmissions(payload, user as User | undefined)
  if (count === null) return null

  const adminRoute = payload.config.routes.admin

  return (
    <section style={{ marginBottom: 'calc(var(--base) * 2)' }} aria-labelledby="new-submissions">
      <h2 id="new-submissions" style={{ marginBottom: 'calc(var(--base) / 2)' }}>
        New submissions{count ? ` (${count})` : ''}
      </h2>
      {count === 0 && <p style={{ margin: 0 }}>Nothing new.</p>}
      <p style={{ margin: 'calc(var(--base) / 2) 0 0' }}>
        <Link href={formatAdminURL({ adminRoute, path: '/collections/submissions?where[status][equals]=new' })}>
          View new submissions
        </Link>
      </p>
    </section>
  )
}
