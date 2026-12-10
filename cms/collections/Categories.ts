import { APIError, type CollectionConfig } from 'payload'

import { isEditorOrAdmin } from '../access/roles'
import { slugField } from '../fields/slug'
import { ICONS } from '../icons'
import { revalidateTaxonomyHook } from '../revalidate'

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
    afterChange: [revalidateTaxonomyHook],
    afterDelete: [revalidateTaxonomyHook],
    beforeDelete: [
      async ({ req, id }) => {
        // Count both the main rows and the latest versions: admin saves are draft saves, which only write the
        // version, so a post's category may exist nowhere else. A post counted in both is one post.
        const posts = new Set<number | string>()
        const { docs } = await req.payload.find({
          collection: 'posts',
          where: { category: { equals: id } },
          pagination: false,
          depth: 0,
          overrideAccess: true,
          req,
        })
        for (const doc of docs) posts.add(doc.id)
        const versions = await req.payload.findVersions({
          collection: 'posts',
          where: { and: [{ 'version.category': { equals: id } }, { latest: { equals: true } }] },
          pagination: false,
          depth: 0,
          overrideAccess: true,
          req,
        })
        for (const { parent } of versions.docs) posts.add(parent)
        if (posts.size > 0) {
          const n = posts.size
          throw new APIError(`This category is used by ${n} ${n === 1 ? 'post. Move it' : 'posts. Move them'} first.`, 409)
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
