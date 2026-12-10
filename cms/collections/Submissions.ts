import type { CollectionConfig, FieldAccess } from 'payload'

import { hasRole, isAdmin, isEditorOrAdmin } from '../access/roles'
import { INQUIRY_TYPES, TURNOVERS } from '../forms/options'

// What the visitor sent is written by the form route handler (Local API, overrideAccess) and never edited.
const serverOnly: { create: FieldAccess; update: FieldAccess } = { create: () => false, update: () => false }
const readOnly = { readOnly: true }

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    group: 'Inbox',
    useAsTitle: 'name',
    defaultColumns: ['name', 'form', 'status', 'owner', 'createdAt'],
    hidden: ({ user }) => !hasRole(user as never, 'editor', 'admin'),
  },
  defaultSort: '-createdAt',
  access: { read: isEditorOrAdmin, update: isEditorOrAdmin, delete: isAdmin, create: () => false },
  fields: [
    {
      name: 'form',
      type: 'select',
      required: true,
      options: [
        { label: 'Contact', value: 'contact' },
        { label: 'E-invoicing', value: 'e-invoicing' },
      ],
      access: serverOnly,
      admin: readOnly,
    },
    { name: 'name', type: 'text', required: true, access: serverOnly, admin: readOnly },
    { name: 'email', type: 'email', required: true, access: serverOnly, admin: readOnly },
    { name: 'phone', type: 'text', access: serverOnly, admin: readOnly },
    { name: 'company', type: 'text', access: serverOnly, admin: readOnly },
    {
      name: 'inquiryType',
      type: 'select',
      options: INQUIRY_TYPES.map((value) => ({ label: value, value })),
      access: serverOnly,
      admin: readOnly,
    },
    { name: 'subject', type: 'text', access: serverOnly, admin: readOnly },
    { name: 'message', type: 'textarea', access: serverOnly, admin: readOnly },
    {
      name: 'turnover',
      type: 'select',
      options: TURNOVERS.map((value) => ({ label: value, value })),
      access: serverOnly,
      admin: readOnly,
    },
    { name: 'sourcePath', type: 'text', access: serverOnly, admin: readOnly },
    {
      name: 'utm',
      type: 'group',
      access: serverOnly,
      admin: readOnly,
      fields: [
        { name: 'source', type: 'text' },
        { name: 'medium', type: 'text' },
        { name: 'campaign', type: 'text' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      filterOptions: { role: { in: ['editor', 'admin'] } },
      admin: { position: 'sidebar' },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Internal; never shown to the visitor.' },
    },
  ],
}
