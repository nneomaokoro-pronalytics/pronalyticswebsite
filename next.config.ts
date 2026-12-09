import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

// Old static URLs keep working: /about.html -> /about, /index.html -> /
const pages = ['about', 'taxanchor360', 'tax-intelligence', 'contact', 'events']

const config: NextConfig = {
  output: 'standalone',
  // The page scripts set up animations once, by hand; StrictMode's double run in dev would set them up twice.
  reactStrictMode: false,
  // Several root layouts (site, landing, Payload) need one app-wide 404 for unmatched URLs.
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', statusCode: 301 },
      ...pages.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, statusCode: 301 })),
      // News & Insights keeps its live URL, /blog (page metadata doc)
      { source: '/news', destination: '/blog', statusCode: 301 },
      { source: '/news.html', destination: '/blog', statusCode: 301 },
      // TaxAnchor360 doc: these old pages 301 to the matching section of /taxanchor360
      { source: '/vat-reconciliation', destination: '/taxanchor360#vat-reconciliation', statusCode: 301 },
      { source: '/erp-integrations', destination: '/taxanchor360#erp-integrations', statusCode: 301 },
      { source: '/audit-readiness', destination: '/taxanchor360#audit-readiness', statusCode: 301 },
    ]
  },
}

export default withPayload(config)
