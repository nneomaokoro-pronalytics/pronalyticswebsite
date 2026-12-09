import type { Access, CollectionConfig } from 'payload'

import { hasRole, isLoggedIn } from '../access/roles'
import { revalidateMediaHook } from '../revalidate'

const webp = { format: 'webp', options: { quality: 80 } } as const

// Editors and admins manage every upload; anyone else only their own.
const ownOrEditor: Access = ({ req }) => {
  if (!req.user) return false
  if (hasRole(req.user, 'editor', 'admin')) return true
  return { createdBy: { equals: req.user.id } }
}

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: isLoggedIn,
    update: ownOrEditor,
    delete: ownOrEditor,
  },
  admin: { useAsTitle: 'alt' },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'caption', type: 'text' },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { hidden: true },
      // Set by the server on create; clients can never write it.
      access: { create: () => false, update: () => false },
    },
  ],
  hooks: {
    afterChange: [revalidateMediaHook],
    afterDelete: [revalidateMediaHook],
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user) data.createdBy = req.user.id
        return data
      },
    ],
  },
  upload: {
    // Raster images only. Uploads are served publicly (from the site's own origin when stored on disk), so an
    // SVG or HTML file could carry script.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    imageSizes: [
      { name: 'card', width: 800, formatOptions: webp },
      { name: 'hero', width: 1800, formatOptions: webp },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: webp },
    ],
  },
}
