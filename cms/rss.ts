import type { PostSummary } from './queries'
import { BLOG_DESCRIPTION } from './site'

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c])

export function buildRss(posts: PostSummary[], siteUrl: string): string {
  const items = posts
    .map((p) => {
      const link = `${siteUrl}/blog/${p.slug}`
      const date = p.publishedAt ? `\n      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>${date}
      <description>${esc(p.excerpt)}</description>
    </item>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Pronalytics News &amp; Insights</title>
    <link>${esc(`${siteUrl}/blog`)}</link>
    <description>${esc(BLOG_DESCRIPTION)}</description>
${items}
  </channel>
</rss>
`
}
