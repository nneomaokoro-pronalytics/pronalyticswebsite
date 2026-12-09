import { NextResponse, type NextRequest } from 'next/server'

import { ACCESS_HEADER, accessVerdict } from '@/cms/access/cloudflare'

// The CMS admin and API require a valid Cloudflare Access token in production, so the Access second factor can't be
// skipped by calling the app's App Platform hostname directly. See cms/access/cloudflare.ts.
export async function proxy(request: NextRequest) {
  const verdict = await accessVerdict({
    method: request.method,
    pathname: request.nextUrl.pathname,
    token: request.headers.get(ACCESS_HEADER),
  })
  if (verdict === 'allow') return NextResponse.next()
  return verdict === 'misconfigured'
    ? text('The CMS is not available: Cloudflare Access is not configured.', 503)
    : text('Forbidden: open the CMS at the site address, which signs you in with Cloudflare Access.', 403)
}

function text(body: string, status: number) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
