import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { formSettingsFromEnv, handleFormPost } from '@/cms/forms/handle'

// The public endpoint the site's forms post to. Outside /admin and /api, so Cloudflare Access does not apply.
// Only POST is exported: Next answers 405 to every other method.
export const dynamic = 'force-dynamic'

export async function POST(request: Request, { params }: { params: Promise<{ form: string }> }) {
  const { form } = await params
  let payload: Payload
  try {
    payload = await getPayload({ config })
  } catch (err) {
    // No Payload logger without Payload; still answer in the endpoint's JSON shape.
    console.error('Form endpoint: could not start Payload', err)
    return Response.json({ ok: false }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
  return handleFormPost(request, form, { payload, settings: formSettingsFromEnv() })
}
