import type { CollectionConfig } from 'payload'

// Minimal for now: Task 3 adds roles, auth settings and access control.
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: true,
  fields: [{ name: 'name', type: 'text' }],
}
