import type { CollectionConfig, FieldAccess } from 'payload'

import { hasRole, isAdmin, isEditorOrAdmin } from '../access/roles'

// What the visitor sent is written by the form route handler and never edited, so the stored address stays normalized.
const serverOnly: { create: FieldAccess; update: FieldAccess } = { create: () => false, update: () => false }
const readOnly = { readOnly: true }

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    group: 'Inbox',
    useAsTitle: 'email',
    hidden: ({ user }) => !hasRole(user as never, 'editor', 'admin'),
  },
  defaultSort: '-createdAt',
  access: { read: isEditorOrAdmin, update: isEditorOrAdmin, delete: isAdmin, create: () => false },
  fields: [
    // The route handler stores the address trimmed and lowercased.
    { name: 'email', type: 'email', required: true, unique: true, access: serverOnly, admin: readOnly },
    { name: 'sourcePath', type: 'text', access: serverOnly, admin: readOnly },
  ],
}
