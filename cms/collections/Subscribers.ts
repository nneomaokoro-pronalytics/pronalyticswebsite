import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin, isEditorOrAdmin } from '../access/roles'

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
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'sourcePath', type: 'text', access: { create: () => false, update: () => false } },
  ],
}
