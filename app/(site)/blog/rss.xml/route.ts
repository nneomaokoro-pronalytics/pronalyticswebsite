import { getLatestForFeed } from '@/cms/queries'
import { buildRss } from '@/cms/rss'
import { SITE_URL } from '@/cms/site'

export const dynamic = 'force-dynamic'

export async function GET() {
  const posts = await getLatestForFeed()
  return new Response(buildRss(posts, SITE_URL), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
