import { draftMode } from 'next/headers'

import { isSlug } from '@/cms/fields/slug'
import { getCmsUser } from '@/cms/preview'

// The admin's Preview button. Only a logged-in CMS user gets draft mode; the article page checks the session again
// on every draft render, so the draft-mode cookie on its own never shows a draft.
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? ''
  if (!isSlug(slug)) return text('Not a valid post slug', 400)
  if (!(await getCmsUser())) return text('Log in to the CMS to preview drafts', 401)
  ;(await draftMode()).enable()
  return new Response(null, { status: 307, headers: { Location: `/blog/${slug}`, 'Cache-Control': 'no-store' } })
}

function text(body: string, status: number) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}
