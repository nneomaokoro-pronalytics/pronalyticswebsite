import type { IconKey, Theme } from '../icons'

export type CategorySeed = {
  name: string
  slug: string
  description: string
  icon: IconKey
  theme: Theme
  order: number
}

// The 10 categories from `CATS` in the blog page script. "All" is not stored.
export const CATEGORY_SEED: CategorySeed[] = [
  {
    name: 'E-Invoicing',
    slug: 'e-invoicing',
    description:
      'Mandates, deadlines, platform changes and what compliance requires',
    icon: 'document',
    theme: 'navy',
    order: 1,
  },
  {
    name: 'VAT & Tax',
    slug: 'vat-tax',
    description:
      'VAT, withholding tax, corporate income tax and filing obligations',
    icon: 'percent',
    theme: 'sky',
    order: 2,
  },
  {
    name: 'AML & KYC',
    slug: 'aml-kyc',
    description:
      'Financial crime compliance, customer due diligence and supervisory expectations',
    icon: 'shield',
    theme: 'navy',
    order: 3,
  },
  {
    name: 'Payroll & HR',
    slug: 'payroll-hr',
    description:
      'Payroll tax, PAYE and employer obligations',
    icon: 'card',
    theme: 'gold',
    order: 4,
  },
  {
    name: 'Audit & Compliance',
    slug: 'audit-compliance',
    description:
      'Preparing for examinations, responding to them, and the evidence that holds up',
    icon: 'magnifier',
    theme: 'sky',
    order: 5,
  },
  {
    name: 'ERP & Integration',
    slug: 'erp-integration',
    description:
      'Connecting finance systems to regulator platforms',
    icon: 'integration',
    theme: 'navy',
    order: 6,
  },
  {
    name: 'African Markets',
    slug: 'african-markets',
    description:
      'How compliance works across African jurisdictions, and what changes at a border',
    icon: 'globe',
    theme: 'gold',
    order: 7,
  },
  {
    name: 'Industry News',
    slug: 'industry-news',
    description:
      'What is happening across the sectors we serve',
    icon: 'industry',
    theme: 'stone',
    order: 8,
  },
  {
    name: 'NRS Updates',
    slug: 'nrs-updates',
    description:
      'Announcements, circulars and changes from the Nigeria Revenue Service',
    icon: 'megaphone',
    theme: 'navy',
    order: 9,
  },
  {
    name: 'Editorial',
    slug: 'editorial',
    description:
      'Our own view on where compliance is going',
    icon: 'pen',
    theme: 'gold',
    order: 10,
  },
]
