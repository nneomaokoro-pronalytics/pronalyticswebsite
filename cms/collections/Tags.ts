import type { CollectionConfig } from 'payload'

import { isEditorOrAdmin, isLoggedIn } from '../access/roles'
import { slugField } from '../fields/slug'
import { revalidateTaxonomyHook } from '../revalidate'

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'name' },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isEditorOrAdmin,
    delete: isEditorOrAdmin,
  },
  hooks: { afterChange: [revalidateTaxonomyHook], afterDelete: [revalidateTaxonomyHook] },
  fields: [{ name: 'name', type: 'text', required: true, unique: true }, slugField('name')],
}
