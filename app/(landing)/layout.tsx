import RootDocument, { rootMetadata, rootViewport } from '@/components/RootDocument'

export const metadata = rootMetadata
export const viewport = rootViewport

// The campaign landing page: no site header or footer.
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument>{children}</RootDocument>
}
