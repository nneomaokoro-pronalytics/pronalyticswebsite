import {
  BoldFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

// A highlighted box in an article body: a deadline, an action to take, or a plain note.
export const Callout: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    {
      name: 'tone',
      type: 'select',
      required: true,
      defaultValue: 'note',
      options: [
        { label: 'Deadline', value: 'deadline' },
        { label: 'Action', value: 'action' },
        { label: 'Note', value: 'note' },
      ],
    },
    { name: 'title', type: 'text' },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({
        features: () => [
          ParagraphFeature(),
          BoldFeature(),
          ItalicFeature(),
          UnderlineFeature(),
          OrderedListFeature(),
          UnorderedListFeature(),
          LinkFeature({ enabledCollections: ['posts'] }),
          InlineToolbarFeature(),
        ],
      }),
    },
  ],
}
