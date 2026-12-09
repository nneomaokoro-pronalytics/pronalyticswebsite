import type { MetadataRoute } from 'next'

import { getAllPublishedForSitemap } from '@/cms/queries'
import { SITE_URL } from '@/cms/site'

// Read at request time: nothing touches the database during the build.
export const dynamic = 'force-dynamic'

const STATIC_ROUTES = [
  '/',
  '/about',
  '/taxanchor360',
  '/tax-intelligence',
  '/contact',
  '/events',
  '/blog',
  '/nrs-e-invoicing',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPublishedForSitemap()
  return [
    ...STATIC_ROUTES.map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ]
}
