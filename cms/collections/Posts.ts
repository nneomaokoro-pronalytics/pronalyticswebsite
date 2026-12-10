import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

import { hasRole, isLoggedIn } from '../access/roles'
import { Callout } from '../blocks/Callout'
import { slugField } from '../fields/slug'
import {
  cancelScheduleOnWriterEdit,
  computeReadingTime,
  guardPublish,
  reviewStatusTransition,
  setAuthors,
  stampPublishedAt,
  trackSlugChange,
  uniquePostSlug,
  writersSaveDrafts,
} from '../hooks/posts'
import { noteDraftSave, revalidatePostHook } from '../revalidate'

// Every rule that depends on who owns a post returns a query, not a yes or no, so bulk operations with a broad
// `where` are narrowed to the permitted posts in the database query itself.

const published: Where = { _status: { equals: 'published' } }

const readPosts: Access = ({ req }) => {
  if (hasRole(req.user, 'editor', 'admin')) return true
  if (req.user) return { or: [{ createdBy: { equals: req.user.id } }, published] }
  return published
}

// Version history holds every draft and the review notes, so writers see only their own posts' history.
const readPostVersions: Access = ({ req }) => {
  if (hasRole(req.user, 'editor', 'admin')) return true
  if (req.user) return { 'version.createdBy': { equals: req.user.id } }
  return false
}

// Payload asks this with `data: { _status: 'published' }` to decide publish permission: the admin's Publish and
// Schedule controls and the schedule-publish handler (queue or cancel a schedule) all rely on the answer.
const updatePosts: Access = ({ req, data }) => {
  if (hasRole(req.user, 'editor', 'admin')) return true
  if (!req.user || data?._status === 'published') return false
  return { createdBy: { equals: req.user.id } }
}

// A writer may delete their own post only if it has never been published.
const deletePosts: Access = ({ req }) => {
  if (hasRole(req.user, 'editor', 'admin')) return true
  if (!req.user) return false
  const neverPublished: Where[] = [{ publishedAt: { exists: false } }, { _status: { not_equals: 'published' } }]
  return { and: [{ createdBy: { equals: req.user.id } }, ...neverPublished] }
}

const editorsOnly: FieldAccess = ({ req }) => hasRole(req.user, 'editor', 'admin')
// Review notes are between a post's writer and the editors. Reads pass `doc`; the admin's form state passes only
// `data` (the document being edited, or values the client sent back, so it reveals nothing the client didn't have).
const ownerOrEditor: FieldAccess = ({ req, doc, data }) => {
  if (hasRole(req.user, 'editor', 'admin')) return true
  const owner = (doc ?? data)?.createdBy
  return Boolean(req.user) && (typeof owner === 'object' ? owner?.id : owner) === req.user?.id
}
const serverOnly: FieldAccess = () => false

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'reviewStatus', '_status', 'publishedAt'],
    // The Preview button: the route checks the CMS session, turns on draft mode and opens the article.
    preview: (doc) =>
      typeof doc.slug === 'string' && doc.slug
        ? `${process.env.NEXT_PUBLIC_SERVER_URL ?? ''}/api/preview?slug=${encodeURIComponent(doc.slug)}`
        : null,
  },
  access: {
    read: readPosts,
    readVersions: readPostVersions,
    create: isLoggedIn,
    update: updatePosts,
    delete: deletePosts,
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  hooks: {
    beforeOperation: [writersSaveDrafts, noteDraftSave],
    // guardPublish runs first, so nothing else is computed for a save that is about to be refused.
    beforeChange: [
      guardPublish,
      cancelScheduleOnWriterEdit,
      setAuthors,
      computeReadingTime,
      stampPublishedAt,
      trackSlugChange,
    ],
    afterChange: [revalidatePostHook],
    afterDelete: [revalidatePostHook],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    // The review workflow sits at the top of the sidebar: the status, the editor's notes, and the buttons that move it.
    {
      name: 'reviewStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In review', value: 'in_review' },
        { label: 'Changes requested', value: 'changes_requested' },
      ],
      // Read-only in the form: ReviewActions changes it. The hook enforces the writer's allowed moves on the server.
      admin: { position: 'sidebar', readOnly: true },
      hooks: { beforeChange: [reviewStatusTransition] },
      // A duplicate starts as a fresh draft, whatever state the original was in.
      disableDuplicate: true,
    },
    {
      name: 'reviewActions',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/cms/admin/ReviewActions#ReviewActions' } },
    },
    {
      name: 'reviewNotes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Written by an editor when sending a post back.',
        // Shown once there are notes, and while changes are requested so the editor can write them.
        condition: (data) => Boolean(data?.reviewNotes) || data?.reviewStatus === 'changes_requested',
      },
      access: { read: ownerOrEditor, create: editorsOnly, update: editorsOnly },
      disableDuplicate: true,
    },
    {
      ...slugField('title'),
      admin: {
        position: 'sidebar',
        description:
          'Used in the URL. Generated from the title when left empty. Changing it on a live post keeps a redirect.',
      },
      hooks: { beforeValidate: [uniquePostSlug] },
      // Not copied: uniquePostSlug gives the duplicate a free slug from its title (`-2`, `-3`), as for a new post.
      disableDuplicate: true,
    },
    {
      name: 'previousSlugs',
      type: 'text',
      hasMany: true,
      index: true,
      admin: { hidden: true },
      access: { create: serverOnly, update: serverOnly },
      disableDuplicate: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      maxLength: 240,
      admin: { description: 'At most 240 characters. Shown on cards and under the article title.' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      hasMany: false,
      admin: { position: 'sidebar' },
    },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true, admin: { position: 'sidebar' } },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: "Optional. Without one, the category's art is used." },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: () => [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          BoldFeature(),
          ItalicFeature(),
          UnderlineFeature(),
          OrderedListFeature(),
          UnorderedListFeature(),
          LinkFeature({ enabledCollections: ['posts'] }),
          BlockquoteFeature(),
          UploadFeature({ enabledCollections: ['media'] }),
          BlocksFeature({ blocks: [Callout] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'The newest featured post leads the blog page.' },
      access: { create: editorsOnly, update: editorsOnly },
      disableDuplicate: true,
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' }, description: 'Set on first publish.' },
      access: { create: editorsOnly, update: editorsOnly },
      // Not copied, so a duplicate is stamped when it is first published rather than dated like the original.
      disableDuplicate: true,
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true, description: 'Minutes, computed from the body.' },
      access: { create: serverOnly, update: serverOnly },
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text', admin: { description: 'Falls back to the title.' } },
        { name: 'metaDescription', type: 'textarea', admin: { description: 'Falls back to the excerpt.' } },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Falls back to the cover image, then the site default.' },
        },
      ],
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
      access: { read: isLoggedIn, create: serverOnly, update: serverOnly },
    },
    {
      name: 'updatedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
      access: { read: isLoggedIn, create: serverOnly, update: serverOnly },
    },
  ],
}
