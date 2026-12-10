// Site navigation: header menus, mobile menu and footer columns all read from here.

export type NavItem = { key: string; href: string; name: string; desc: string; icon: string }
export type NavGroup = { key: 'products' | 'services' | 'company'; label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    key: 'products',
    label: 'Products',
    items: [
      {
        key: 'taxanchor360',
        href: '/taxanchor360',
        name: 'TaxAnchor360',
        desc: 'NRS e-invoicing and tax compliance platform',
        icon: 'M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 12h6 M10 15.5h6 M10 19h3',
      },
      {
        key: 'tax-intelligence',
        href: '/tax-intelligence',
        name: 'Tax Intelligence',
        desc: 'Tax insight and analysis for finance teams',
        icon: 'M3 20h18 M6 16v-5 M11 16V7 M16 16v-8 M20 4l-5 4-4-3-6 5',
      },
    ],
  },
  {
    key: 'services',
    label: 'Services',
    items: [
      {
        key: 'aml',
        href: '/aml',
        name: 'AML',
        desc: 'Anti-money laundering compliance',
        icon: 'M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5',
      },
      {
        key: 'kyc',
        href: '/kyc',
        name: 'KYC',
        desc: 'Customer due diligence and verification',
        icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7 M16 11l2 2 4-4',
      },
      {
        key: 'audit',
        href: '/audit',
        name: 'Audit',
        desc: 'Audit readiness and examination support',
        icon: 'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4',
      },
      {
        key: 'capacity',
        href: '/capacity-building',
        name: 'Capacity Building',
        desc: 'Training for finance and compliance teams',
        icon: 'M2 9l10-5 10 5-10 5z M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5 M22 9v6',
      },
      {
        key: 'scf',
        href: '/supply-chain-finance',
        name: 'Supply Chain Finance',
        desc: 'Working capital backed by verified invoices',
        icon: 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
      },
    ],
  },
  {
    key: 'company',
    label: 'Company',
    items: [
      {
        key: 'about',
        href: '/about',
        name: 'About us',
        desc: 'Who we are and how we work',
        icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5h.01',
      },
      {
        key: 'events',
        href: '/events',
        name: 'Events',
        desc: 'Briefings, workshops and conferences',
        icon: 'M4 5h16v15H4z M4 10h16 M9 3v4 M15 3v4',
      },
      {
        key: 'news',
        href: '/blog',
        name: 'News & Insights',
        desc: 'Regulatory updates, guides and analysis',
        icon: 'M4 4h13v16H6a2 2 0 0 1-2-2z M17 8h3v10a2 2 0 0 1-2 2 M8 8h5 M8 12h5 M8 16h3',
      },
    ],
  },
]

/** The card on the right of each dropdown. */
export const FEATURE: Record<
  NavGroup['key'],
  { href: string; title: string; line: string; cta: string; icon: string }
> = {
  products: {
    href: '/contact',
    title: 'See it on your data',
    line: 'A guided walkthrough with a specialist',
    cta: 'Request a demo',
    icon: 'M3 4h18v12H3z M8 20h8 M12 16v4 M10 7.5v5l4-2.5z',
  },
  services: {
    href: '/contact',
    title: 'Not sure where to start?',
    line: 'Talk it through with a compliance specialist',
    cta: 'Book a consultation',
    icon: 'M4 5h12v9H9l-4 3v-3H4z M16 9h4v8h-1v3l-4-3h-4v-3',
  },
  company: {
    href: '/contact',
    title: 'Offices in three cities',
    line: 'Lagos, London and Dublin',
    cta: 'Contact the team',
    icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9 M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9',
  },
}

/** Which nav key a path belongs to, for the "current page" state. */
export function pageKey(path: string) {
  if (path === '/') return 'home'
  const slug = path
    .replace(/^\//, '')
    .replace(/\/$/, '')
    .replace(/\.html$/, '')
  const all = NAV.flatMap((g) => g.items)
  // A page under a nav entry (an article under /blog) marks that entry.
  const section = slug.split('/')[0]
  return (all.find((i) => i.href === '/' + slug) ?? all.find((i) => i.href === '/' + section))?.key ?? slug
}
