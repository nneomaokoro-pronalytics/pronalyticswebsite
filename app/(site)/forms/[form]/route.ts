import { getPayload } from 'payload'

import config from '@payload-config'
import { formSettingsFromEnv, handleFormPost } from '@/cms/forms/handle'

// The public endpoint the site's forms post to. Outside /admin and /api, so Cloudflare Access does not apply.
// Only POST is exported: Next answers 405 to every other method.
export const dynamic = 'force-dynamic'

export async function POST(request: Request, { params }: { params: Promise<{ form: string }> }) {
  const { form } = await params
  const payload = await getPayload({ config })
  return handleFormPost(request, form, { payload, settings: formSettingsFromEnv() })
}
