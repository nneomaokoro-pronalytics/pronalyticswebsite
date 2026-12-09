import { draftMode } from 'next/headers'

import { isSlug } from '@/cms/fields/slug'

// Leaves preview: back to the published article, or to the blog when there's no usable slug.
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? ''
  ;(await draftMode()).disable()
  const location = isSlug(slug) ? `/blog/${slug}` : '/blog'
  return new Response(null, { status: 307, headers: { Location: location, 'Cache-Control': 'no-store' } })
}
