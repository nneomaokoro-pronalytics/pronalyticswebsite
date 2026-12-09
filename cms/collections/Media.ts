import type { CollectionConfig } from 'payload'

// A stub: Task 5 adds image sizes, access control and storage.
export const Media: CollectionConfig = {
  slug: 'media',
  fields: [{ name: 'alt', type: 'text', required: true }],
  upload: true,
}
