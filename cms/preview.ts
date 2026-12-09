import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'
import type { User } from '@/payload-types'

/** The CMS user making this request (from the Payload session cookie), or null. */
export async function getCmsUser(): Promise<User | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return user?.collection === 'users' ? (user as User) : null
}

export const PREVIEW_SLUG = /^[a-z0-9-]{1,120}$/
