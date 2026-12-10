import type { MetadataRoute } from 'next'

import { SITE_URL } from '@/cms/site'

export default function robots(): MetadataRoute.Robots {
  return {
    // Uploaded images are served under /api/media/file/ when they aren't on R2: crawlers and link previews need them.
    rules: [{ userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
