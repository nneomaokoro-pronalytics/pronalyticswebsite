import crypto from 'crypto'
import {
  APIError,
  Forbidden,
  UnauthorizedError,
  ValidationError,
  type Access,
  type CollectionAfterChangeHook,
  type CollectionAfterLoginHook,
  type CollectionAfterOperationHook,
  type CollectionBeforeLoginHook,
  type CollectionBeforeOperationHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type PayloadRequest,
  type Where,
} from 'payload'

import { hasRole, isAdmin } from '@/cms/access/roles'
import { accessLinkEndpoint } from '@/cms/endpoints/accessLink'
import type { User } from '@/payload-types'

export const EMAIL_DOMAIN = '@pronalytics.ng'
export const MIN_PASSWORD_LENGTH = 12

function passwordError(password: unknown): ValidationError | null {
  if (typeof password !== 'string' || password.length >= MIN_PASSWORD_LENGTH) return null
  return new ValidationError({
    collection: 'users',
    // Payload's error toast names the field by its label, so the label carries the rule.
    errors: [
      {
        path: 'password',
        label: `Password (at least ${MIN_PASSWORD_LENGTH} characters)`,
        message: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
      },
    ],
  })
}

// Update: admins edit everyone; everyone else only themselves. Anonymous requests get nothing.
const adminOrSelf: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin')) return true
  return user ? { id: { equals: user.id } } : false
}

// Read: admins see everyone; everyone else sees themselves. Reading is wider than editing: editors also see
// editors and admins, so the owner picker on a form submission can list them. Writers still see only themselves.
const readUsers: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin')) return true
  if (hasRole(user, 'editor') && user) {
    const where: Where = { or: [{ id: { equals: user.id } }, { role: { in: ['editor', 'admin'] } }] }
    return where
  }
  return user ? { id: { equals: user.id } } : false
}

// Company addresses only, and passwords of at least 12 characters wherever one is set (create, or a
// password change through update). Password resets are checked in `guardOperations`, because resetPassword
// hands this hook the stored user rather than the new password, and resetPassword never sets `data.password`,
// so the own-password rule below doesn't touch it.
const validateEmailAndPassword: CollectionBeforeValidateHook<User> = ({ data, operation, originalDoc, req }) => {
  const password = (data as { password?: unknown } | undefined)?.password
  // Nobody sets a password for someone else: only the user themselves may change it (others get a reset link).
  if (operation === 'update' && password && (!req.user || String(req.user.id) !== String(originalDoc?.id))) {
    throw new APIError("Use a reset link to change another person's password.", 403, null, true)
  }
  if (typeof data?.email === 'string' && !data.email.trim().toLowerCase().endsWith(EMAIL_DOMAIN)) {
    throw new ValidationError({
      collection: 'users',
      errors: [
        {
          path: 'email',
          label: `Email (must end in ${EMAIL_DOMAIN})`,
          message: `Use a company email address ending in ${EMAIL_DOMAIN}.`,
        },
      ],
    })
  }
  const error = passwordError(password)
  if (error) throw error
  return data
}

// Closes the ways in that don't go through an admin:
// - forgotPassword runs only for issueAccessLink (cms/endpoints/accessLink.ts), the one caller that sets
//   `context.accessLink`. The public /api/users/forgot-password endpoint and the admin's "forgot password"
//   page are refused.
// - create needs a logged-in user (collection access then requires an admin), or `context.bootstrap`, which
//   only server-side code can set (createAdmin, the test helpers, the demo seed). This blocks
//   /api/users/first-register and the create-first-user screen.
// - a user created by someone (an admin) gets a random password nobody knows, whatever was typed into the
//   form; they set their own through the invite link. Only server-side bootstrap creates keep theirs.
const guardOperations: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation === 'forgotPassword' && req.context?.accessLink !== true) throw new Forbidden(req.t)
  if (operation === 'create') {
    if (!req.user && req.context?.bootstrap !== true) throw new Forbidden(req.t)
    if (req.user) {
      const { data } = args as { data?: Record<string, unknown> }
      return { ...args, data: { ...data, password: crypto.randomBytes(32).toString('base64url') } }
    }
  }
  if (operation === 'resetPassword') {
    const error = passwordError((args as { data?: { password?: unknown } }).data?.password)
    if (error) throw error
  }
  await keepAnActiveAdmin(operation, args as Record<string, unknown>, req)
  return args
}

// Payload makes a used reset token unusable by moving its expiry to "now". Clear the token outright as well,
// so a used link can never match again.
const clearUsedResetToken: CollectionAfterOperationHook = async ({ operation, req, result }) => {
  if (operation !== 'resetPassword') return result
  const id = (result as { user?: { id?: number | string } } | undefined)?.user?.id
  if (id !== undefined) {
    await req.payload.db.updateOne({
      collection: 'users',
      id,
      data: { resetPasswordToken: null, resetPasswordExpiration: null },
      req,
      returning: false,
    })
  }
  return result
}

const LAST_ADMIN = 'There must be at least one active admin.'

// Active means not explicitly deactivated: `active` defaults to true, and a null counts as active, as it does
// for rejectInactive.
const isActive: Where = { or: [{ active: { equals: true } }, { active: { exists: false } }] }

// Keep at least one active admin, or nobody could invite people or issue links again (createAdmin refuses
// once any admin exists).
// - It runs once per operation, before any document is touched, on the whole set the operation targets: by
//   id, or every document a bulk `where` matches. Bulk operations process their documents in parallel, so
//   per-document hooks would each see the others' admins still in place and let all of them go.
// - It applies to changes made by a user, i.e. every HTTP path. Server code without a user (test resets,
//   seeds) is trusted, like everywhere else in the Local API.
// - Residual: two separate requests that each remove a different one of the last two admins at the same instant
//   can both pass. That needs two admins acting simultaneously against each other.
async function keepAnActiveAdmin(operation: string, args: Record<string, unknown>, req: PayloadRequest) {
  if (!req.user || (operation !== 'update' && operation !== 'delete')) return
  if (operation === 'update') {
    const data = (args.data ?? {}) as Partial<User>
    const demotes = data.role !== undefined && data.role !== 'admin'
    if (!demotes && data.active !== false) return
  }

  // The documents this operation would touch, as this user is allowed to see them.
  const scope: Where =
    args.id !== undefined ? { id: { equals: args.id as number | string } } : ((args.where as Where) ?? {})
  const { docs: targets } = await req.payload.find({
    collection: 'users',
    where: { and: [scope, { role: { equals: 'admin' } }, isActive] },
    pagination: false,
    depth: 0,
    overrideAccess: false,
    req,
  })
  if (targets.length === 0) return

  const { totalDocs: remaining } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, isActive, { id: { not_in: targets.map((u) => u.id) } }] },
    req,
  })
  if (remaining === 0) throw new APIError(LAST_ADMIN, 400, null, true)
}

const rejectInactive: CollectionBeforeLoginHook<User> = ({ req, user }) => {
  if (user.active === false) throw new UnauthorizedError(req.t)
  return user
}

// Logging in (including through an invite link) turns later links for this user into reset links.
const markLoggedIn: CollectionAfterLoginHook<User> = async ({ req, user }) => {
  if (user.hasLoggedIn) return user
  await req.payload.db.updateOne({
    collection: 'users',
    id: user.id,
    data: { hasLoggedIn: true },
    req,
    returning: false,
  })
  return { ...user, hasLoggedIn: true }
}

// Deactivating a user ends every session they have, so they are logged out at their next request.
const endSessionsOnDeactivate: CollectionAfterChangeHook<User> = async ({ doc, operation, previousDoc, req }) => {
  if (operation !== 'update' || doc.active !== false || previousDoc?.active === false) return doc
  await req.payload.db.updateOne({
    collection: 'users',
    id: doc.id,
    data: { sessions: [] },
    req,
    returning: false,
  })
  return { ...doc, sessions: [] }
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'active'],
    description:
      'To add someone, enter their details and any password (it is replaced with a random one), save, then ' +
      'send them the invite link from the sidebar.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    forgotPassword: { expiration: 48 * 60 * 60 * 1000 },
    useSessions: true,
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
  },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: readUsers,
    update: adminOrSelf,
    unlock: isAdmin,
  },
  endpoints: [accessLinkEndpoint],
  hooks: {
    beforeOperation: [guardOperations],
    beforeValidate: [validateEmailAndPassword],
    beforeLogin: [rejectInactive],
    afterLogin: [markLoggedIn],
    afterChange: [endSessionsOnDeactivate],
    afterOperation: [clearUsedResetToken],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'writer',
      saveToJWT: true,
      options: [
        { label: 'Writer', value: 'writer' },
        { label: 'Editor', value: 'editor' },
        { label: 'Admin', value: 'admin' },
      ],
      access: { update: isAdmin },
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      access: { update: isAdmin },
      admin: {
        position: 'sidebar',
        description: 'Unchecking this ends the user’s sessions and stops them logging in.',
      },
    },
    {
      // Set by the afterLogin hook; decides whether the sidebar button offers an invite or a reset link.
      name: 'hasLoggedIn',
      type: 'checkbox',
      defaultValue: false,
      access: { create: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'accessLink',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '/cms/admin/AccessLinkButton#AccessLinkButton' },
      },
    },
  ],
}
