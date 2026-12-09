import type { Metadata } from 'next'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'News & Insights on Compliance, E-Invoicing and Tax' },
  description:
    'News and insights on compliance, e-invoicing and tax. Follow NRS mandates, VAT deadlines and audit rules, with what each change means for your business.',
  keywords: [
    'e-invoicing and tax compliance news',
    'NRS updates',
    'VAT news Nigeria',
    'e-invoicing insights',
    'tax compliance guides',
    'audit and compliance articles',
  ],
  alternates: { canonical: '/blog' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'News & Insights on Compliance, E-Invoicing and Tax',
    description:
      'News and insights on compliance, e-invoicing and tax. Follow NRS mandates, VAT deadlines and audit rules, with what each change means for your business.',
    url: '/blog',
  },
}

export default function NewsPage() {
  return (
    <>
      <main>
        {/* Hero: torn paper */}
        <section className="paper-hero">
          <div className="ph-photo">
            <img src="/assets/lagos-marina.jpg" alt="" width="933" height="1400" />
            <svg className="tear" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M0,140 L0,57.8 L0.0,57.8 L23.4,64.6 L44.6,63.1 L68.7,56.0 L91.0,59.5 L120.0,53.9 L137.3,43.3 L166.7,50.4 L177.7,60.0 L210.9,61.5 L235.7,54.4 L246.0,56.9 L257.5,50.7 L273.3,41.3 L294.4,39.2 L324.6,41.8 L350.0,40.6 L375.9,37.2 L392.6,45.7 L426.5,53.4 L453.4,50.0 L469.0,46.7 L480.6,53.7 L500.3,60.5 L519.5,68.8 L549.9,55.3 L564.9,63.8 L586.2,71.1 L605.7,68.1 L630.8,70.1 L647.3,63.4 L665.3,70.5 L693.5,65.7 L709.4,55.1 L720.8,65.1 L735.1,63.8 L755.8,57.3 L783.4,49.8 L808.8,43.7 L828.9,38.7 L845.4,46.8 L874.7,42.6 L905.9,40.2 L925.4,45.0 L950.8,36.7 L984.5,34.6 L1000.7,41.8 L1018.6,36.3 L1030.4,34.7 L1054.4,36.1 L1078.8,35.9 L1099.7,45.4 L1121.3,45.7 L1152.1,39.9 L1165.8,49.8 L1195.4,42.5 L1210.0,45.1 L1242.5,40.2 L1275.4,47.8 L1299.8,48.1 L1312.3,38.1 L1345.4,36.1 L1372.3,36.8 L1402.1,36.5 L1419.2,38.6 L1440.0,35.2 L1440,140 Z"
                fill="#EEF2F7"
              />
              <path
                d="M0,140 L0,59.3 L0.0,59.3 L23.4,69.2 L44.6,68.8 L68.7,62.2 L91.0,66.4 L120.0,58.3 L137.3,51.4 L166.7,56.1 L177.7,62.1 L210.9,63.9 L235.7,58.9 L246.0,60.9 L257.5,53.4 L273.3,44.8 L294.4,46.7 L324.6,46.1 L350.0,45.2 L375.9,46.2 L392.6,52.9 L426.5,60.4 L453.4,55.2 L469.0,52.3 L480.6,58.6 L500.3,65.3 L519.5,73.4 L549.9,62.4 L564.9,70.6 L586.2,78.2 L605.7,69.8 L630.8,76.2 L647.3,70.2 L665.3,78.6 L693.5,71.1 L709.4,64.9 L720.8,67.6 L735.1,68.2 L755.8,63.8 L783.4,56.4 L808.8,49.3 L828.9,44.9 L845.4,54.2 L874.7,50.2 L905.9,44.3 L925.4,52.7 L950.8,46.1 L984.5,41.8 L1000.7,45.2 L1018.6,41.4 L1030.4,43.5 L1054.4,40.2 L1078.8,42.8 L1099.7,50.5 L1121.3,50.8 L1152.1,47.1 L1165.8,51.3 L1195.4,47.3 L1210.0,52.9 L1242.5,45.7 L1275.4,55.8 L1299.8,52.0 L1312.3,43.3 L1345.4,40.2 L1372.3,42.5 L1402.1,43.5 L1419.2,42.5 L1440.0,42.6 L1440,140 Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <div className="wrap ph-body">
            <div className="ph-title">
              {' '}
              <span className="ph-frame" aria-hidden="true"></span>{' '}
              <span className="kicker">Pronalytics News &amp; Insights</span>{' '}
              <h1>
                <span className="h1-main">News and insights</span>{' '}
                <span className="h1-sub">
                  on compliance,{' '}
                  <span className="gold-t" style={{ whiteSpace: 'nowrap' }}>
                    e&#8209;invoicing
                  </span>{' '}
                  and tax
                </span>
              </h1>
            </div>
            <div className="ph-copy">
              {' '}
              <span className="ph-rule" aria-hidden="true"></span>{' '}
              <p className="lede">
                Regulatory updates, practical guides, and expert perspective from the team that implements these rules
                for a living. Written for the people who have to act on them, not for observers.
              </p>
            </div>
          </div>
        </section>

        {/* Section 1: Search */}
        <section className="wrap search-sec">
          <p className="filters-intro">Filter by what you are responsible for.</p>
          <div className="find-row">
            <form className="search" role="search" data-no-submit="">
              {' '}
              <label className="search-box">
                {' '}
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>{' '}
                <input
                  id="q"
                  type="search"
                  placeholder="Search 400+ articles on compliance, tax and e-invoicing (try a deadline, a form name or a tax type)"
                  aria-label="Search articles"
                  autoComplete="off"
                />{' '}
              </label>{' '}
            </form>
            <div className="chips" role="group" aria-label="Filter articles by category" id="chips"></div>
          </div>
        </section>

        {/* Section 2: Featured */}
        <section className="wrap" id="featured-sec">
          {' '}
          <a className="featured rv" href="#">
            {' '}
            <div className="featured-media">
              <img
                src="/assets/hero-advisor.jpg"
                alt="A compliance specialist in the office"
                width="1800"
                height="1200"
              />
            </div>
            <div className="featured-body">
              <div className="featured-label">
                <span className="kicker">Latest</span>
                <span className="tag">E-Invoicing</span>
              </div>
              <h2>NRS e-invoicing: what changes for mid-sized businesses, and when to start preparing</h2>
              <p className="stand">
                Real-time invoice validation is moving beyond the largest taxpayers. Here is what the rollout asks of
                finance teams, the systems work it implies, and a realistic timeline for getting ready.
              </p>
              <div className="meta">
                <span>28 Nov 2026</span>
                <i></i>
                <span>8 min read</span>
              </div>{' '}
              <span className="flink">
                Read article{' '}
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>{' '}
            </div>{' '}
          </a>{' '}
        </section>

        {/* Filters + grid */}
        <section
          className="wrap"
          id="articles"
          style={{ paddingTop: 'clamp(40px,5vw,72px)', paddingBottom: 'var(--sec)' }}
        >
          <div className="grid" id="grid" aria-live="polite"></div>
          <div className="empty" id="empty" hidden>
            <p id="empty-text">
              Nothing published in this category yet. Browse the latest across all topics, or search for what you need.
            </p>
            <div className="actions">
              {' '}
              <button className="btn" type="button" id="show-all">
                Browse the latest
              </button>{' '}
              <button className="btn btn-ghost" type="button" id="focus-search">
                Search articles
              </button>{' '}
            </div>
          </div>

          <nav className="pager" aria-label="Pagination" id="pager">
            <p className="count">
              Page <b>1</b> of <b>34</b> &middot; <b>408</b> articles
            </p>
            <div className="pages">
              {' '}
              <span className="arrow" aria-disabled="true" aria-label="Previous page">
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </span>{' '}
              <a href="#" aria-current="page">
                1
              </a>
              <a href="#">2</a>
              <a href="#">3</a>
              <span>&hellip;</span>
              <a href="#">34</a>{' '}
              <a className="arrow" href="#" aria-label="Next page">
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>{' '}
            </div>
          </nav>
        </section>

        {/* Newsletter */}
        <section className="newsletter sec">
          <div className="wrap nl-grid">
            <div className="rv">
              <h2 className="h2">Get the change before it reaches your deadline</h2>
              <p className="lede">
                Regulatory deadlines rarely arrive with warning. We send a short email when something changes that
                affects the organizations we work with: a new mandate, a moved deadline, enforcement that has started.
                No marketing and no filler.
              </p>
            </div>
            <div className="rv">
              <form className="nl-form" id="nl-form" noValidate>
                {' '}
                <label htmlFor="nl-email">Work email</label>{' '}
                <div className="nl-row">
                  {' '}
                  <input id="nl-email" type="email" autoComplete="email" placeholder="you@company.com" required />{' '}
                  <button className="btn btn-gold" type="submit">
                    Subscribe
                  </button>{' '}
                </div>{' '}
                <small id="nl-note">Unsubscribe in one click. We never share your address.</small>{' '}
              </form>
              <div className="nl-done" id="nl-done" hidden>
                <i>&#10003;</i>
                <p>
                  <b>You are subscribed.</b>We will only write when something changes that you need to act on.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="closing sec">
          <div className="wrap closing-stack rv">
            <h2 className="h2">Reading about it is not the same as being ready for it</h2>
            <p className="lede">
              If something here applies to your business and you are not sure where you stand, we will tell you. Book a
              30-minute compliance readiness review and we will map your current position against what the rules now
              require.
            </p>
            <div className="closing-actions">
              {' '}
              <a className="btn" href="/contact#message">
                Request a Demo{' '}
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>{' '}
              <a className="btn btn-ghost" href="#">
                Explore our products and services
              </a>{' '}
            </div>
          </div>
        </section>
      </main>
      <Runtime />
    </>
  )
}
