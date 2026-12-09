import Link from 'next/link'
import type { ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import type { User } from '@/payload-types'

import { hasRole } from '../access/roles'

const LIMIT = 10

const updated = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/**
 * Dashboard panel (admin.components.beforeDashboard): posts waiting for an editor, newest change first. Editors and
 * admins only; writers see nothing.
 *
 * A writer's "Submit for review" is a draft save, so `in_review` lives on the latest version, not on the main row:
 * the query reads latest versions (`draft: true`), as the admin's post list does.
 */
export async function AwaitingReview({ payload, user }: ServerProps) {
  if (!hasRole(user as User | undefined, 'editor', 'admin')) return null

  const adminRoute = payload.config.routes.admin
  const { docs, totalDocs } = await payload.find({
    collection: 'posts',
    draft: true,
    where: { reviewStatus: { equals: 'in_review' } },
    sort: '-updatedAt',
    limit: LIMIT,
    depth: 0,
    select: { title: true, createdBy: true, updatedAt: true },
    overrideAccess: false,
    user,
  })

  // Editors can't read other users' records, so their names are looked up here, after the role check above.
  const writerIDs = [...new Set(docs.map((d) => (typeof d.createdBy === 'object' ? d.createdBy?.id : d.createdBy)))]
  const { docs: writers } = writerIDs.length
    ? await payload.find({
        collection: 'users',
        where: { id: { in: writerIDs.filter(Boolean) } },
        select: { name: true },
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
    : { docs: [] }
  const nameOf = new Map(writers.map((w) => [w.id, w.name]))

  return (
    <section style={{ marginBottom: 'calc(var(--base) * 2)' }} aria-labelledby="awaiting-review">
      <h2 id="awaiting-review" style={{ marginBottom: 'calc(var(--base) / 2)' }}>
        Awaiting review{totalDocs ? ` (${totalDocs})` : ''}
      </h2>
      {docs.length === 0 ? (
        <p style={{ margin: 0 }}>Nothing waiting for review.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {docs.map((post) => {
            const writerID = typeof post.createdBy === 'object' ? post.createdBy?.id : post.createdBy
            return (
              <li
                key={post.id}
                style={{ padding: 'calc(var(--base) / 2) 0', borderBottom: '1px solid var(--theme-elevation-100)' }}
              >
                <Link href={formatAdminURL({ adminRoute, path: `/collections/posts/${post.id}` })}>
                  <strong>{post.title || 'Untitled'}</strong>
                </Link>
                <div style={{ color: 'var(--theme-elevation-650)' }}>
                  {(writerID && nameOf.get(writerID)) || 'Unknown writer'} · updated{' '}
                  <time dateTime={post.updatedAt}>{updated.format(new Date(post.updatedAt))}</time>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p style={{ margin: 'calc(var(--base) / 2) 0 0' }}>
        <Link href={formatAdminURL({ adminRoute, path: '/collections/posts?where[reviewStatus][equals]=in_review' })}>
          View all in review
        </Link>
      </p>
    </section>
  )
}
