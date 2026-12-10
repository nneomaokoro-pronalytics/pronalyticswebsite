import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'
import type { Post, User } from '@/payload-types'

import { getPostBySlug, getPreviewPost } from './queries'

/** The CMS user making this request (from the Payload session cookie), or null. */
export async function getCmsUser(): Promise<User | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return user?.collection === 'users' ? (user as User) : null
}

/**
 * Which version of an article a request gets. A draft is possible only while draft mode is on AND the request
 * still carries a valid CMS session (`getUser` is asked only then): the draft-mode cookie alone (leaked, forwarded,
 * or outliving a logout) gets the public, published page. Even then getPreviewPost shows a writer only their own
 * drafts. `preview` is true when a logged-in preview shows something not live: a draft, or a pending edit of a live
 * post (it drives the bar and noindex). A live post with no pending edit, or another writer's post shown as published,
 * is not a preview, even with draft mode on.
 */
export async function resolveArticle(
  slug: string,
  { draftModeEnabled, getUser }: { draftModeEnabled: boolean; getUser: () => Promise<User | null> },
): Promise<{ post: Post | null; preview: boolean }> {
  const user = draftModeEnabled ? await getUser() : null
  if (user) {
    const post = await getPreviewPost(slug, user)
    // With draft: true Payload returns the newest version, which says `published` only when it is what is live.
    return { post, preview: post?._status !== 'published' }
  }
  return { post: await getPostBySlug(slug), preview: false }
}
