import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import RootDocument, { rootMetadata, rootViewport } from '@/components/RootDocument'
import NotFoundView from './_not-found/NotFoundView'
import './_not-found/not-found.css'
// Shared styles load after the page's own, as on every other page, so they win ties.
import '@/app/globals.css'

// Shown for every URL no route matches. It bypasses the route-group layouts, so it brings the
// document, header and footer itself, and the root metadata (favicon, metadataBase) and viewport too.
export const metadata: Metadata = {
  ...rootMetadata,
  title: { absolute: 'Page not found | Pronalytics' },
  description: 'There is no page at this address on pronalytics.ng.',
}

export const viewport = rootViewport

export default function GlobalNotFound() {
  return (
    <RootDocument>
      <Header />
      <NotFoundView />
      <Footer />
    </RootDocument>
  )
}
