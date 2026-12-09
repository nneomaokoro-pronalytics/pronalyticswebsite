import Header from '@/components/Header'
import Footer from '@/components/Footer'

// The main site: full navigation and footer around every page.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  )
}
