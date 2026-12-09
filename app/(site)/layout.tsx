import Header from '@/components/Header'
import Footer from '@/components/Footer'
import RootDocument, { rootMetadata, rootViewport } from '@/components/RootDocument'

export const metadata = rootMetadata
export const viewport = rootViewport

// The main site: full navigation and footer around every page.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument>
      <Header />
      {children}
      <Footer />
    </RootDocument>
  )
}
