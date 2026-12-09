'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { boot } from '@/components/boot'
import { NAV, type NavItem } from '@/components/nav'

type Page = Pick<NavItem, 'href' | 'name' | 'desc' | 'icon'>

const navItems = NAV.flatMap((g) => g.items)
const fromNav = (key: string) => navItems.find((i) => i.key === key)!

/** The pages that exist. Keep in step with the routes under app/. */
const LIVE: Page[] = [
  fromNav('taxanchor360'),
  fromNav('tax-intelligence'),
  fromNav('about'),
  fromNav('events'),
  fromNav('news'),
  {
    href: '/contact',
    name: 'Contact',
    desc: 'Offices in Lagos, London and Dublin',
    icon: 'M4 5h12v9H9l-4 3v-3H4z M16 9h4v8h-1v3l-4-3h-4v-3',
  },
]
const HOME: Page = { href: '/', name: 'Homepage', desc: '', icon: '' }
const ALSO: Page[] = [{ href: '/nrs-e-invoicing', name: 'NRS e-invoicing', desc: '', icon: '' }]

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const up = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = up
    }
  }
  return row[b.length]
}

/** The live page whose address is closest to the one asked for, so a typo still gets somewhere. */
function closest(slug: string) {
  let best = HOME
  let bestD = Infinity
  for (const p of [...LIVE, ...ALSO]) {
    const target = p.href.slice(1)
    const d = distance(slug, target)
    // Allow about one wrong letter in three, so /taxanchr finds /taxanchor360 but /tax finds nothing.
    if (d <= Math.max(2, Math.floor(Math.max(slug.length, target.length) / 3)) && d < bestD) [best, bestD] = [p, d]
  }
  return best
}

const noSubscribe = () => () => {}

function readable(path: string) {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function PillArrow() {
  return (
    <span className="ar">
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  )
}

export default function NotFoundView() {
  // The header and footer scripts, as on every other page.
  useEffect(() => boot(() => {}, []), [])

  // This page is prerendered once for every missing URL, so the address is only known in the browser.
  // Until then (and with scripting off) it renders the generic copy, hidden by CSS while scripts start.
  const path = useSyncExternalStore(
    noSubscribe,
    () => location.pathname,
    () => null,
  )
  const slug =
    (path ?? '')
      .split('/')[1]
      ?.toLowerCase()
      .replace(/\.[a-z0-9]+$/, '') ?? ''
  // A menu entry that 404s is a page we haven't published yet (the nav links ahead of the site).
  const planned = navItems.find((i) => i.href === '/' + slug && !LIVE.includes(i))
  const next = planned ? null : closest(slug)

  return (
    <main className={path === null ? 'nf is-pending' : 'nf'}>
      <section className="wrap nf-hero">
        <div className="nf-grid">
          <div className="nf-copy">
            {planned ? (
              <>
                <h1>
                  Our {planned.name} page is <em className="gold-t">on its way</em>
                </h1>
                <p className="lede">
                  We haven&apos;t published it yet, but the work behind it is running today:{' '}
                  {planned.desc.charAt(0).toLowerCase() + planned.desc.slice(1)}. Tell us what you need and a specialist
                  will take it from there.
                </p>
                <div className="nf-actions">
                  <a className="btn btn-pill" href="/contact">
                    Talk to us about {planned.name} <PillArrow />
                  </a>
                  <a className="text-link" href="/">
                    Go to the homepage
                  </a>
                </div>
              </>
            ) : (
              <>
                <h1>
                  There&apos;s no page at <em className="gold-t">this address</em>
                </h1>
                <p className="lede">
                  The link may be out of date, or the address may have a typo. Try the closest match, or start again
                  from one of the pages below.
                </p>
                <div className="nf-actions">
                  <a className="btn btn-pill" href="/">
                    Go to the homepage <PillArrow />
                  </a>
                  <a className="text-link" href="/contact">
                    Contact the team
                  </a>
                </div>
              </>
            )}
          </div>

          <aside className="nf-card" aria-label="What we looked up">
            <div className="nf-card-head">
              <span className="nf-card-ico">
                <Icon d="M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 13.5l4 4 M14 13.5l-4 4" />
              </span>
              <span>Address you asked for</span>
            </div>
            <p className="nf-addr">
              <span>pronalytics.ng</span>
              {path && readable(path)}
            </p>
            <dl className="nf-rows">
              <div>
                <dt>Status</dt>
                <dd>
                  {planned ? (
                    <span className="nf-chip is-soon">Not published yet</span>
                  ) : (
                    <span className="nf-chip">Not found (404)</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>{planned ? 'Who can help' : 'Closest match'}</dt>
                <dd>
                  {planned ? (
                    <a href="/contact">A compliance specialist</a>
                  ) : (
                    <a href={next!.href}>
                      {next!.name}
                      {next!.href !== '/' && <small>pronalytics.ng{next!.href}</small>}
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="wrap nf-pages" aria-labelledby="nf-pages-h">
        <h2 id="nf-pages-h">Start from one of these pages</h2>
        <ul>
          {LIVE.map((p) => (
            <li key={p.href}>
              <a className="px-item" href={p.href}>
                <span className="px-ico">
                  <Icon d={p.icon} />
                </span>
                <span>
                  <b>{p.name}</b>
                  <span>{p.desc}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
