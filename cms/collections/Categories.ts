import { APIError, type CollectionConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { slugField } from '../fields/slug'
import { ICONS } from '../icons'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'theme', 'icon', 'order'] },
  access: {
    read: () => true,
    create: isEditorOrAdmin,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  defaultSort: 'order',
  hooks: {
    beforeDelete: [
      async ({ req, id }) => {
        // The posts collection arrives in a later task; until then nothing can reference a category.
        if (!req.payload.collections['posts' as never]) return
        const { totalDocs } = await req.payload.count({
          collection: 'posts' as never,
          where: { category: { equals: id } },
          req,
          overrideAccess: true,
        })
        if (totalDocs > 0) {
          throw new APIError(`This category is used by ${totalDocs} posts. Move them first.`, 409)
        }
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
    slugField('name'),
    { name: 'description', type: 'text', admin: { description: 'One line, shown as the chip tooltip.' } },
    {
      name: 'icon',
      type: 'select',
      required: true,
      options: Object.keys(ICONS),
    },
    {
      name: 'theme',
      type: 'select',
      required: true,
      options: ['navy', 'sky', 'gold', 'stone'],
    },
    { name: 'order', type: 'number', required: true, defaultValue: 100, admin: { description: 'Chip order.' } },
  ],
}
