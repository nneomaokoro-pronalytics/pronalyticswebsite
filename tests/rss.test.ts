import { expect, test } from 'vitest'

import { buildRss } from '@/cms/rss'
import type { PostSummary } from '@/cms/queries'

const post = (over: Partial<PostSummary> = {}): PostSummary => ({
  id: 'post-1',
  title: 'Tax & "VAT" <2027>',
  slug: 'tax-vat',
  excerpt: "It's about <b>rules</b> & more",
  publishedAt: '2026-11-28T22:30:00Z',
  readingTime: 4,
  category: { name: 'Tax', slug: 'tax', theme: 'gold', icon: 'card' },
  cover: null,
  ...over,
})

test('escapes text, formats pubDate and lists every post', () => {
  const xml = buildRss([post(), post({ id: 'post-2', slug: 'two', title: 'Two' })], 'https://pronalytics.ng')
  expect(xml).toContain('Tax &amp; &quot;VAT&quot; &lt;2027&gt;')
  expect(xml).toContain('It&apos;s about &lt;b&gt;rules&lt;/b&gt; &amp; more')
  expect(xml).toContain('<guid isPermaLink="true">https://pronalytics.ng/blog/tax-vat</guid>')
  expect(xml).toContain('<link>https://pronalytics.ng/blog</link>')
  expect(xml).toContain('<title>Pronalytics News &amp; Insights</title>')
  const date = /<pubDate>([^<]+)<\/pubDate>/.exec(xml)?.[1] ?? ''
  expect(date).toMatch(/^\w{3}, \d{2} \w{3} \d{4}/)
  expect(xml.match(/<item>/g)).toHaveLength(2)
})
