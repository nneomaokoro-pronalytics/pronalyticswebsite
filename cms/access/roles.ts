import type { PayloadRequest } from 'payload'

import type { User } from '@/payload-types'

export type Role = 'writer' | 'editor' | 'admin'

export function hasRole(user: User | null | undefined, ...roles: Role[]): boolean {
  return Boolean(user?.role && roles.includes(user.role))
}

// These return plain booleans (never a query), so each works both as a collection `Access` and as a
// field-level `access` function.
type BooleanAccess = (args: { req: PayloadRequest }) => boolean

export const isAdmin: BooleanAccess = ({ req }) => hasRole(req.user, 'admin')

export const isEditorOrAdmin: BooleanAccess = ({ req }) => hasRole(req.user, 'editor', 'admin')

export const isLoggedIn: BooleanAccess = ({ req }) => Boolean(req.user)
