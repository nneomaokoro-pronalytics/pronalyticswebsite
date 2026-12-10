import type { Metadata } from 'next'
import NotFoundView from '../_not-found/NotFoundView'
import '../_not-found/not-found.css'
// Shared styles load after the page's own, as on every other page, so they win ties.
import '@/app/globals.css'

// Shown when a site page calls notFound(). The site layout supplies the header and footer.
export const metadata: Metadata = {
  title: { absolute: 'Page not found | Pronalytics' },
  description: 'There is no page at this address on pronalytics.ng.',
}

export default function NotFound() {
  return <NotFoundView />
}
