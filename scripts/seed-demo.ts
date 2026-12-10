import crypto from 'crypto'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import { issueAccessLink } from '@/cms/endpoints/accessLink'
import { slugify } from '@/cms/fields/slug'
import type { Category, Media, Tag, User } from '@/payload-types'

// Fills a freshly migrated local database with demo users and posts, and prints an access link for each user.
// Run it with `bun run cms:seed-demo`, i.e. `payload run scripts/seed-demo.ts`. Never in production.
//
// Every write passes `disableRevalidate`: there is no Next request here, and nothing has been cached yet.
const context = { disableRevalidate: true }

const USERS = [
  { email: 'admin@pronalytics.ng', name: 'Ada Admin', role: 'admin' },
  { email: 'editor@pronalytics.ng', name: 'Emeka Editor', role: 'editor' },
  { email: 'writer@pronalytics.ng', name: 'Wale Writer', role: 'writer' },
] as const

const TAGS = ['E-invoicing', 'VAT', 'Form VAT 01', 'Withholding tax', 'PAYE', 'NRS'] as const
type TagName = (typeof TAGS)[number]

// --- Lexical body builders ----------------------------------------------------------------------------------

const text = (t: string) => ({
  type: 'text',
  text: t,
  format: 0,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const base = { direction: 'ltr', format: '', indent: 0, version: 1 } as const
const p = (...parts: (string | ReturnType<typeof text>)[]) => ({
  type: 'paragraph',
  ...base,
  textFormat: 0,
  textStyle: '',
  children: parts.map((part) => (typeof part === 'string' ? text(part) : part)),
})
const h2 = (t: string) => ({ type: 'heading', tag: 'h2', ...base, children: [text(t)] })
const ul = (...items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  ...base,
  children: items.map((item, i) => ({ type: 'listitem', value: i + 1, ...base, children: [text(item)] })),
})
type Node = { type: string; version: number; [key: string]: unknown }
const root = (children: Node[]) => ({ root: { type: 'root', ...base, children } })
function callout(tone: 'deadline' | 'action' | 'note', title: string, body: string): Node {
  return {
    type: 'block',
    format: '',
    version: 2,
    fields: {
      id: crypto.randomBytes(12).toString('hex'),
      blockName: '',
      blockType: 'callout',
      tone,
      title,
      content: root([p(body)]),
    },
  }
}

// --- Content ------------------------------------------------------------------------------------------------

type PostSeed = {
  title: string
  excerpt: string
  category: string
  tags: TagName[]
  body: Node[]
  author: 'editor' | 'writer'
  daysAgo?: number
  cover?: { alt: string; from: string; to: string }
  featured?: boolean
  state: 'published' | 'in_review' | 'draft'
}

const POSTS: PostSeed[] = [
  {
    title: 'NRS e-invoicing: the deadlines large taxpayers need to plan for',
    excerpt:
      'E-invoicing is being phased in by turnover band, starting with large taxpayers. Here is what the rollout asks of finance teams and how to plan the months before your go-live date.',
    category: 'e-invoicing',
    tags: ['E-invoicing', 'NRS'],
    author: 'editor',
    daysAgo: 2,
    featured: true,
    cover: { alt: 'Navy and blue gradient with a gold band', from: '#0F2744', to: '#4082D2' },
    state: 'published',
    body: [
      p(
        'The Nigeria Revenue Service is moving business-to-business invoicing onto a central platform. Every invoice a covered business issues has to be validated by the platform before it reaches the buyer, and the rollout is phased by annual turnover.',
      ),
      h2('Who goes first'),
      p(
        'Large taxpayers are in the first wave, followed by medium and then smaller businesses. Your NRS tax office will confirm which band you sit in; do not assume the band from last year’s turnover alone.',
      ),
      callout(
        'deadline',
        'Confirm your go-live date now',
        'Write to your tax office for written confirmation of your band and start date. Integration work usually takes longer than the notice period.',
      ),
      h2('What has to change in your systems'),
      ul(
        'Invoices must carry the buyer’s TIN and the platform’s validation reference.',
        'Credit notes follow the same route as invoices.',
        'Rejected invoices need a clear owner in finance to correct and resubmit them.',
      ),
      p(
        'Start with a test run on a sample of last month’s invoices. It shows quickly where master data, especially customer TINs, needs cleaning.',
      ),
    ],
  },
  {
    title: 'Filing your monthly VAT return: a checklist before the 21st',
    excerpt:
      'VAT returns are due by the 21st of the following month. This checklist covers the reconciliations to finish first, so the figures on Form VAT 01 match your ledger.',
    category: 'vat-tax',
    tags: ['VAT', 'Form VAT 01'],
    author: 'editor',
    daysAgo: 6,
    cover: { alt: 'Blue and sky gradient with a gold band', from: '#1B4F8C', to: '#A9D0F7' },
    state: 'published',
    body: [
      p(
        'Most late or wrong VAT returns come from the same few gaps: sales that were invoiced but not booked, input VAT claimed on invoices that do not qualify, and credit notes missed in the month they were issued.',
      ),
      h2('Before you open the return'),
      ul(
        'Reconcile output VAT in the ledger to your sales invoices for the month.',
        'Match input VAT claims to valid supplier invoices that carry your TIN.',
        'List credit notes issued and received, and check each is reflected once.',
      ),
      callout(
        'deadline',
        'Due by the 21st',
        'The return and any VAT payable are due by the 21st day of the month after the transactions. Late filing and late payment attract separate penalties.',
      ),
      h2('Keep the evidence together'),
      p(
        'Save the reconciliation with the filed return. If the figures are ever queried, the reconciliation is the first thing an examiner will ask for.',
      ),
    ],
  },
  {
    title: 'Withholding tax on contracts: where deductions usually go wrong',
    excerpt:
      'Withholding tax is simple in principle and easy to get wrong in practice. The common errors are the wrong base, missed credit notes, and receipts that never reach the supplier.',
    category: 'vat-tax',
    tags: ['Withholding tax'],
    author: 'writer',
    daysAgo: 11,
    state: 'published',
    body: [
      p(
        'When you pay a supplier for a qualifying contract, you deduct withholding tax and remit it to the tax authority. The supplier then uses the credit against their own income tax. Each step has a common failure.',
      ),
      h2('Deducting on the right amount'),
      p(
        'Withholding tax is calculated on the amount excluding VAT. Deducting on the VAT-inclusive total overstates the deduction and leaves you reconciling differences with the supplier.',
      ),
      callout(
        'action',
        'Check your payment run settings',
        'Confirm that your ERP calculates withholding tax on the net amount and applies the rate for the supplier’s category.',
      ),
      h2('Getting the credit to the supplier'),
      p(
        'A supplier can only use the credit once the remittance is recorded against their TIN. Remit on time and send the receipt; it saves a round of emails at their year end.',
      ),
    ],
  },
  {
    title: 'PAYE remittance: what employers must file each month',
    excerpt:
      'PAYE is deducted from salaries and remitted to the state where each employee lives. A short guide to the monthly remittance and the annual return that follows it.',
    category: 'payroll-hr',
    tags: ['PAYE'],
    author: 'writer',
    daysAgo: 17,
    state: 'published',
    body: [
      p(
        'Employers deduct PAYE from employees’ pay each month and remit it to the relevant state internal revenue service. For staff spread across states, that means more than one remittance.',
      ),
      h2('The monthly cycle'),
      ul(
        'Run payroll and compute PAYE using the current reliefs and bands.',
        'Remit each state’s total by its due date, usually the 10th of the following month.',
        'Keep the remittance receipts with the payroll for the month.',
      ),
      callout(
        'note',
        'Annual returns',
        'Each state also expects an annual return of employees’ pay and tax deducted early in the following year. The monthly receipts make it quick to prepare.',
      ),
    ],
  },
  {
    title: 'Preparing for a tax audit: the records examiners ask for first',
    excerpt:
      'A tax audit goes faster when the first request is answered in days, not weeks. These are the records examiners usually start with, and how to keep them ready.',
    category: 'audit-compliance',
    tags: ['VAT', 'Withholding tax'],
    author: 'editor',
    daysAgo: 24,
    state: 'published',
    body: [
      p(
        'An audit notice usually comes with a list of documents. The list varies, but the first requests are predictable, and having them ready sets the tone for the rest of the examination.',
      ),
      h2('The first requests'),
      ul(
        'Audited financial statements and the tax computations filed with them.',
        'VAT returns with the reconciliations behind them.',
        'Withholding tax and PAYE remittance receipts.',
        'The fixed asset register and capital allowance schedules.',
      ),
      callout(
        'action',
        'Name one owner',
        'Give one person responsibility for the audit file and every response. Mixed answers from different teams are the most common cause of extended audits.',
      ),
    ],
  },
  {
    title: 'Connecting your ERP to the NRS e-invoicing platform',
    excerpt:
      'Whether you integrate directly or through an accredited provider, the ERP work is similar: clean master data, a reliable submission queue and a way to handle rejections.',
    category: 'erp-integration',
    tags: ['E-invoicing', 'NRS'],
    author: 'editor',
    daysAgo: 31,
    state: 'published',
    body: [
      p(
        'Most businesses will connect their ERP to the e-invoicing platform through an accredited system integrator rather than build the connection themselves. Either way, the work inside the ERP is much the same.',
      ),
      h2('Three things to get right'),
      ul(
        'Master data: customer TINs, addresses and product classifications.',
        'A submission queue that retries and never sends the same invoice twice.',
        'A rejection workflow, so an invalid invoice is corrected and resubmitted the same day.',
      ),
      callout(
        'note',
        'Test with real invoices',
        'Use a sample of last quarter’s invoices in the test environment. Edge cases such as credit notes and foreign-currency sales show up quickly.',
      ),
    ],
  },
  {
    title: 'Input VAT recovery: which supplier invoices qualify',
    excerpt:
      'Not every invoice with VAT on it lets you recover that VAT. A guide to the invoice details and purchase types that decide whether input VAT can be claimed.',
    category: 'vat-tax',
    tags: ['VAT', 'Form VAT 01'],
    author: 'writer',
    state: 'in_review',
    body: [
      p(
        'Input VAT is the VAT you pay on purchases. It can be set against the output VAT you charge, but only when the invoice and the purchase both qualify.',
      ),
      h2('What the invoice must show'),
      ul(
        'The supplier’s name, address and TIN.',
        'Your business name and TIN.',
        'The VAT charged, shown separately from the price.',
      ),
      callout(
        'action',
        'Ask for a corrected invoice',
        'If a supplier invoice is missing your TIN, ask for a corrected one before you claim the VAT. It is far easier than defending the claim later.',
      ),
    ],
  },
  {
    title: 'Customer due diligence for fintechs: a practical outline',
    excerpt:
      'A working outline of customer due diligence for a growing fintech: what to collect at onboarding, when to do more, and how to keep records that stand up to review.',
    category: 'aml-kyc',
    tags: [],
    author: 'writer',
    state: 'draft',
    body: [
      p('Notes for a first draft. The structure below follows the onboarding journey.'),
      h2('At onboarding'),
      p('Identity, address and, for business customers, the people who own and control the business.'),
      callout('note', 'To do', 'Add the tiered limits section and examples from the supervisory guidance.'),
    ],
  },
]

// A simple branded cover: a diagonal gradient, a gold band and two soft circles.
async function coverPNG(from: string, to: string): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1125" viewBox="0 0 2000 1125">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="2000" height="1125" fill="url(#g)"/>
  <circle cx="1620" cy="260" r="380" fill="#ffffff" fill-opacity="0.07"/>
  <circle cx="1820" cy="980" r="260" fill="#ffffff" fill-opacity="0.05"/>
  <rect x="140" y="820" width="520" height="22" rx="11" fill="#FFC637"/>
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

// --- The seed -----------------------------------------------------------------------------------------------

const RESET_HELP = `To start again, give the seed an empty, migrated database, for example:
  docker exec postgres psql -U postgres -c 'ALTER DATABASE pronalytics_cms_dev RENAME TO pronalytics_cms_dev_old'
  docker exec postgres psql -U postgres -c 'CREATE DATABASE pronalytics_cms_dev'
  bun run migrate && bun run cms:seed-demo`

async function seedDemo(payload: Payload): Promise<{ role: string; user: User; url: string }[]> {
  const { totalDocs: posts } = await payload.count({ collection: 'posts' })
  const { totalDocs: seedUsers } = await payload.count({
    collection: 'users',
    where: { email: { in: USERS.map((u) => u.email) } },
  })
  if (posts > 0 || seedUsers > 0) {
    throw new Error(`This database already has posts or demo users, so the seed would duplicate them.\n${RESET_HELP}`)
  }

  const { docs: categories } = await payload.find({ collection: 'categories', limit: 0, pagination: false })
  const category = new Map<string, Category>(categories.map((c) => [c.slug, c]))
  for (const slug of new Set(POSTS.map((post) => post.category))) {
    if (!category.has(slug)) throw new Error(`Category "${slug}" is missing. Run \`bun run migrate\` first.`)
  }

  const users = {} as Record<(typeof USERS)[number]['role'], User>
  for (const { email, name, role } of USERS) {
    users[role] = await payload.create({
      collection: 'users',
      // A random password nobody knows: each person sets their own through their access link.
      data: { email, name, role, active: true, password: crypto.randomBytes(32).toString('base64url') },
      // No logged-in user here; the users beforeOperation hook allows this create only with the flag.
      context: { ...context, bootstrap: true },
    })
  }

  const tags = new Map<TagName, Tag>()
  for (const name of TAGS)
    tags.set(name, await payload.create({ collection: 'tags', data: { name, slug: slugify(name) }, context }))

  for (const [i, seed] of POSTS.entries()) {
    const author = users[seed.author]
    let cover: Media | undefined
    if (seed.cover) {
      const data = await coverPNG(seed.cover.from, seed.cover.to)
      cover = await payload.create({
        collection: 'media',
        data: { alt: seed.cover.alt, createdBy: users.editor.id },
        file: { data, mimetype: 'image/png', name: `demo-cover-${i + 1}.png`, size: data.length },
        context,
      })
    }

    const published = seed.state === 'published'
    const data = {
      slug: slugify(seed.title),
      title: seed.title,
      excerpt: seed.excerpt,
      category: category.get(seed.category)!.id,
      tags: seed.tags.map((name) => tags.get(name)!.id),
      body: root(seed.body) as never,
      coverImage: cover?.id,
      featured: Boolean(seed.featured),
      _status: published ? ('published' as const) : ('draft' as const),
      reviewStatus: seed.state === 'in_review' ? ('in_review' as const) : ('draft' as const),
      // A writer's published posts were published by the editor.
      createdBy: author.id,
      updatedBy: published ? users.editor.id : author.id,
      ...(published && seed.daysAgo !== undefined
        ? { publishedAt: new Date(Date.now() - seed.daysAgo * 24 * 60 * 60 * 1000).toISOString() }
        : {}),
    }
    // Two calls because Payload's types only accept `draft` as the literal `true`.
    if (published) await payload.create({ collection: 'posts', data, context })
    else await payload.create({ collection: 'posts', draft: true, data, context })
  }

  const links: { role: string; user: User; url: string }[] = []
  for (const { role } of USERS)
    links.push({ role, user: users[role], url: (await issueAccessLink(payload, users[role])).url })
  return links
}

// `payload run` imports this file and exits as soon as the import settles, hence the top-level await.
if (process.env.NODE_ENV === 'production') {
  console.error('The demo seed never runs with NODE_ENV=production.')
  process.exit(1)
}

const { default: config } = await import('@payload-config')
const payload = await getPayload({ config })
let failed = false
try {
  const links = await seedDemo(payload)
  const counts = POSTS.reduce<Record<string, number>>(
    (acc, post) => ({ ...acc, [post.state]: (acc[post.state] ?? 0) + 1 }),
    {},
  )
  console.log(
    `\nDemo content created: ${counts.published ?? 0} published posts, ${counts.in_review ?? 0} in review, ${counts.draft ?? 0} draft.`,
  )
  console.log('\nAccess links (single use, valid for 48 hours). Each person sets their own password:\n')
  for (const { role, user, url } of links) console.log(`  ${role.padEnd(6)}  ${user.email}\n          ${url}\n`)
} catch (error) {
  failed = true
  const details = (error as { data?: { errors?: { message: string }[] } }).data?.errors?.map((e) => e.message)
  console.error(details?.length ? details.join('\n') : error instanceof Error ? error.message : error)
} finally {
  await payload.destroy()
}
if (failed) process.exit(1)
