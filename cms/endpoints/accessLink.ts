import type { Endpoint, Payload, PayloadHandler, PayloadRequest } from 'payload'

import { hasRole } from '@/cms/access/roles'
import type { User } from '@/payload-types'

export type AccessLink = { url: string; kind: 'invite' | 'reset' }

// Mints a single-use password link for `user` and returns its URL. It is the only code that sets
// `context.accessLink`, the flag the users `beforeOperation` hook requires before it lets `forgotPassword` run.
// Generating a link replaces the user's previous one. Callers must have checked that the caller is allowed.
export async function issueAccessLink(payload: Payload, user: User, req?: PayloadRequest): Promise<AccessLink> {
  // forgotPassword merges `context` into req.context on the request it is given, so put the original back
  // afterwards: nothing else done with this request should carry the flag.
  const previousContext = req?.context
  let token: string | null
  try {
    token = await payload.forgotPassword({
      collection: 'users',
      data: { email: user.email },
      disableEmail: true,
      context: { accessLink: true },
      ...(req ? { req } : {}),
    })
  } finally {
    if (req) req.context = previousContext ?? {}
  }
  if (!token) throw new Error(`Could not issue an access link for user ${user.id}`)

  const { routes, admin } = payload.config
  const serverURL = payload.config.serverURL || req?.origin || ''
  return {
    url: `${serverURL}${routes.admin}${admin.routes.reset}/${token}`,
    kind: user.hasLoggedIn ? 'reset' : 'invite',
  }
}

// POST /api/users/:id/access-link (admins only)
export const accessLinkHandler: PayloadHandler = async (req) => {
  if (!hasRole(req.user, 'admin')) {
    return Response.json({ errors: [{ message: 'Only admins can issue access links.' }] }, { status: 403 })
  }

  const id = req.routeParams?.id
  const user =
    typeof id === 'string' || typeof id === 'number'
      ? await req.payload.findByID({ collection: 'users', id, depth: 0, disableErrors: true, req })
      : null
  if (!user) return Response.json({ errors: [{ message: 'User not found.' }] }, { status: 404 })

  return Response.json(await issueAccessLink(req.payload, user, req))
}

export const accessLinkEndpoint: Endpoint = { path: '/:id/access-link', method: 'post', handler: accessLinkHandler }
