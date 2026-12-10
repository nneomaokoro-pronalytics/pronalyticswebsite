import type { Metadata, Viewport } from 'next'
// globals.css is imported by each page after its own styles (see app/*/page.tsx).

export const rootMetadata: Metadata = {
  metadataBase: new URL('https://pronalytics.ng'),
  title: 'Pronalytics',
  openGraph: { siteName: 'Pronalytics', type: 'website' },
  icons: { icon: '/assets/pronalytics-mark.svg' },
}

export const rootViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
