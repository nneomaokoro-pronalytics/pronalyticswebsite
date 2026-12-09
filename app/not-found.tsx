import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import NotFoundView from './_not-found/NotFoundView'
import './_not-found/not-found.css'
// Shared styles load after the page's own, as on every other page, so they win ties.
import '@/app/globals.css'

// Shown for every URL the app doesn't handle. It renders inside the root layout only,
// so it brings the site header and footer itself.
export const metadata: Metadata = {
  title: { absolute: 'Page not found | Pronalytics' },
  description: 'There is no page at this address on pronalytics.ng.',
}

export default function NotFound() {
  return (
    <>
      <Header />
      <NotFoundView />
      <Footer />
    </>
  )
}
