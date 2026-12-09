import type { Metadata } from 'next'
import { SplitHeading } from '@/components/SplitHeading'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'Tax Intelligence | Risk Scoring & Audit Readiness' },
  description:
    'Tax intelligence that flags compliance problems early. See how monitoring, risk scoring, and always-on audit evidence keep your team ahead of exposure.',
  keywords: [
    'tax intelligence',
    'tax compliance monitoring',
    'audit readiness',
    'compliance risk scoring',
    'continuous audit evidence',
    'tax anomaly detection',
    'TaxAnchor360',
  ],
  alternates: { canonical: '/tax-intelligence' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'Tax Intelligence | Risk Scoring & Audit Readiness',
    description:
      'Tax intelligence that flags compliance problems early. See how monitoring, risk scoring, and always-on audit evidence keep your team ahead of exposure.',
    url: '/tax-intelligence',
  },
}

export default function TaxIntelligencePage() {
  return (
    <>
      <main>
        {/* Hero */}
        <section className="hero" id="hero">
          <div className="hbg" id="hbg" aria-hidden="true">
            <span className="hblob b1"></span>
            <span className="hblob b2"></span>
            <span className="hblob b3"></span>
            <div className="hdots"></div>
            <div className="hgrid"></div>
            <div className="hfloor"></div>
            <span className="hspot" id="hspot"></span>
            <span className="hglow"></span>
          </div>
          <div className="wrap hero-in">
            <SplitHeading data-split="" data-gold="finance team" text="Tax intelligence for your finance team" />
            <p className="hero-sub fade" style={{ transitionDelay: '.45s' }}>
              Know where you stand before anyone asks. Tax Intelligence watches your compliance data as it moves, flags
              what looks wrong while it is still small, and keeps your audit evidence assembled.
            </p>
            <div className="ctas fade" style={{ transitionDelay: '.6s' }}>
              {' '}
              <a className="pill pill-ink" href="/contact#message">
                Request a Demo{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
              <a className="pill pill-line" href="/contact">
                Talk to a Specialist
              </a>{' '}
            </div>
            <div
              className="radar"
              id="radar"
              role="img"
              aria-label="Tax Intelligence compliance monitoring and risk scoring dashboard"
            >
              <div className="rd-win">
                <div className="rd-top">
                  <span className="rd-dots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  <b>Tax Intelligence</b>
                  <span className="rd-tabs">
                    <span className="on">Monitoring</span>
                    <span>Risk</span>
                    <span>Forecast</span>
                  </span>
                  <span className="rd-live">Watching 14,206 records</span>
                </div>
                <div className="rd-body">
                  <aside className="rd-side">
                    <div className="gauge">
                      <svg viewBox="0 0 120 70">
                        <path className="g-bg" d="M10 62 A50 50 0 0 1 110 62" />
                        <path className="g-fg" d="M10 62 A50 50 0 0 1 110 62" />
                      </svg>
                      <b>32</b>
                      <small>Risk score · Low</small>
                    </div>
                    <ul className="rd-stats">
                      <li>
                        <span>Flags today</span>
                        <b>3</b>
                      </li>
                      <li>
                        <span>Resolved this week</span>
                        <b>41</b>
                      </li>
                      <li>
                        <span>Next deadline</span>
                        <b>VAT · 21 Nov</b>
                      </li>
                    </ul>
                  </aside>
                  <div className="rd-plot">
                    <svg viewBox="0 0 640 240" preserveAspectRatio="none" className="rd-svg">
                      <defs>
                        <linearGradient id="rdA" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#4082D2" stopOpacity=".2" />
                          <stop offset="1" stopColor="#4082D2" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <g className="rd-grid">
                        <path d="M0 60H640M0 120H640M0 180H640" />
                      </g>
                      <path
                        className="rd-band"
                        d="M0 100 C80 92 140 108 210 98 S330 84 400 94 S520 108 640 90 V160 C520 176 460 162 400 168 S300 182 210 170 S80 176 0 172Z"
                      />
                      <path
                        className="rd-area"
                        d="M0 136 C60 130 110 142 170 134 L200 40 L230 132 C290 124 340 138 380 130 L410 212 L440 128 C500 120 560 132 600 122 L620 30 L640 118 V240 H0Z"
                      />
                      <path
                        className="rd-line"
                        d="M0 136 C60 130 110 142 170 134 L200 40 L230 132 C290 124 340 138 380 130 L410 212 L440 128 C500 120 560 132 600 122 L620 30 L640 118"
                      />
                    </svg>
                    <div className="rd-x">
                      <span>Jun</span>
                      <span>Jul</span>
                      <span>Aug</span>
                      <span>Sep</span>
                      <span>Oct</span>
                      <span>Nov</span>
                    </div>
                    <div className="flag f1" style={{ left: '31.25%', top: '17.5%' }}>
                      <i></i>
                      <span>
                        <b>Duplicate invoice</b>
                        <small>INV-2026-4103 · ₦2.4M</small>
                      </span>
                    </div>
                    <div className="flag f2" style={{ left: '64%', top: '77.6%' }}>
                      <i></i>
                      <span>
                        <b>Unusual VAT treatment</b>
                        <small>Exempt rate on taxable line</small>
                      </span>
                    </div>
                    <div className="flag f3" style={{ left: '96.9%', top: '14%' }}>
                      <i></i>
                      <span>
                        <b>Outside normal range</b>
                        <small>3.2× usual value</small>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. The problem */}
        <section className="sec wrap prob">
          <div className="prob-grid">
            <div>
              <h2 className="rv">
                Most compliance problems are found <span className="gold-t gold-run">far too late</span>
              </h2>
              <div className="prob-body">
                <p className="rv">
                  A misclassified transaction in January becomes a reassessment in October. A reconciliation gap nobody
                  noticed becomes the thing an examiner opens with. By the time these surface through a routine filing
                  cycle, the cheap fix has already expired.
                </p>
                <p className="rv">
                  The issue is rarely carelessness. It is that the data showing the problem sits in several systems,
                  nobody owns the job of reading it continuously, and finance teams are busy closing the month in front
                  of them.
                </p>
                <p className="rv prob-strong">Tax Intelligence does that reading for you, constantly.</p>
              </div>
            </div>
            <div className="tl rv" id="tl" aria-hidden="true">
              <div className="tl-row">
                <span className="tl-m">Jan</span>
                <span className="tl-b">
                  <i style={{ '--w': '12%' }}></i>
                </span>
                <span className="tl-t">Misclassified</span>
              </div>
              <div className="tl-row">
                <span className="tl-m">Mar</span>
                <span className="tl-b">
                  <i style={{ '--w': '24%' }}></i>
                </span>
                <span className="tl-t">Filed as is</span>
              </div>
              <div className="tl-row">
                <span className="tl-m">Jun</span>
                <span className="tl-b">
                  <i style={{ '--w': '44%' }}></i>
                </span>
                <span className="tl-t">Repeats monthly</span>
              </div>
              <div className="tl-row">
                <span className="tl-m">Aug</span>
                <span className="tl-b">
                  <i style={{ '--w': '68%' }}></i>
                </span>
                <span className="tl-t">Interest accrues</span>
              </div>
              <div className="tl-row hot">
                <span className="tl-m">Oct</span>
                <span className="tl-b">
                  <i style={{ '--w': '100%' }}></i>
                </span>
                <span className="tl-t">Reassessment</span>
              </div>
              <div className="tl-foot">
                <span>Cost to fix</span>
                <span className="tl-catch">
                  <i></i>Caught in January with Tax Intelligence
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. What it does */}
        <section className="sec does">
          <div className="wrap">
            <h2 className="rv center">Four things, running quietly in the background</h2>
            <div className="bento">
              <article className="bx rv">
                <div className="bx-vis">
                  <svg viewBox="0 0 300 110" className="anom">
                    <path d="M0 70 C30 66 50 74 80 68 S130 60 160 66 S220 74 250 64 S290 60 300 62" />
                    <circle cx="118" cy="22" r="6" />
                    <circle cx="226" cy="98" r="6" />
                    <circle className="r" cx="118" cy="22" r="6" />
                  </svg>
                </div>
                <h3>Anomaly detection</h3>
                <p>
                  Transactions that do not look like your normal pattern get flagged as they appear: duplicate invoices,
                  unusual tax treatments, values outside your own historical range.
                </p>
              </article>
              <article className="bx rv" data-d="1">
                <div className="bx-vis">
                  <ul className="scores">
                    <li>
                      <span>Lagos entity</span>
                      <b className="lo">18</b>
                    </li>
                    <li>
                      <span>Q3 VAT filing</span>
                      <b className="md">54</b>
                    </li>
                    <li>
                      <span>Abuja entity</span>
                      <b className="hi">81</b>
                    </li>
                  </ul>
                </div>
                <h3>Predictive risk scoring</h3>
                <p>
                  Every entity, filing, and period carries a risk score based on your actual data, so your team spends
                  its attention where the exposure genuinely is.
                </p>
              </article>
              <article className="bx rv">
                <div className="bx-vis">
                  <div className="cal">
                    <span>Nov</span>
                    <span className="due">
                      VAT<small>21</small>
                    </span>
                    <span>
                      WHT<small>21</small>
                    </span>
                    <span className="due">
                      CIT<small>30</small>
                    </span>
                    <span>Dec</span>
                    <span>
                      PAYE<small>10</small>
                    </span>
                  </div>
                </div>
                <h3>Compliance forecasting</h3>
                <p>
                  See the obligations coming before they arrive, with a clear view of what each one will require from
                  you and when.
                </p>
              </article>
              <article className="bx rv" data-d="1">
                <div className="bx-vis">
                  <div className="ev">
                    <span>INV-2026-4182</span>
                    <span>IRN · QR · NRS receipt</span>
                    <span>Matched to Oct VAT return</span>
                  </div>
                </div>
                <h3>Continuous audit evidence</h3>
                <p>
                  Documentation is captured as each transaction happens. Nothing is reconstructed later, because nothing
                  needs to be.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 3. Audit readiness */}
        <section className="sec audit">
          <div className="wrap audit-grid">
            <div>
              <h2 className="rv">
                Audit-ready by design, <span className="gold-t gold-run">not by deadline</span>
              </h2>
              <p className="rv">
                Audit preparation is expensive because it is usually archaeology. Weeks of gathering documents after the
                notice arrives, chasing evidence for transactions nobody remembers, and discovering gaps when it is too
                late to close them.
              </p>
              <p className="rv">
                Tax Intelligence inverts that. Every transaction generates its own traceable evidence at the moment it
                occurs, matched to the return it belongs in. When an examination opens, the work of preparing is already
                done.
              </p>
            </div>
            <div>
              <p className="rm-label rv">What that removes:</p>
              <ul className="removes" id="removes">
                <li>Weeks of document gathering after a notice lands</li>
                <li>Missing evidence for transactions that happened months ago</li>
                <li>Inconsistencies between what you submitted and what your records show</li>
                <li>Penalties and interest on errors you could have caught</li>
                <li>Senior finance time pulled off the business and into defence</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. How it fits */}
        <section className="sec wrap fits">
          <div className="fits-grid">
            <div>
              <h2 className="rv">It runs on data you already have</h2>
              <p className="lede rv">
                Tax Intelligence is a layer of TaxAnchor360, so it reads the same validated data flowing through your
                e-invoicing, reconciliation and reporting. There is no separate system to feed and no second version of
                the truth to maintain.
              </p>
              <p className="fits-strong rv">
                If you already run TaxAnchor360, this switches on. If you do not, it comes with the platform.
              </p>{' '}
              <a className="pill pill-line rv" href="/taxanchor360" style={{ marginTop: '28px' }}>
                Explore TaxAnchor360{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>
            <div className="stack3 rv" aria-hidden="true">
              <div className="pl pl0">
                <span>TaxAnchor360 data layer</span>
                <i></i>
                <i></i>
                <i></i>
              </div>
              <div className="pl pl1">
                <span>Reconciliation &amp; reporting</span>
                <span className="pl-2">E-invoicing &amp; validation</span>
                <i></i>
                <i></i>
              </div>
              <div className="pl pl2">
                <span>Tax Intelligence</span>
                <small>Anomalies, risk, forecasting, evidence</small>
                <svg viewBox="0 0 120 40">
                  <path d="M0 32 C20 30 30 22 45 24 S70 10 85 12 S110 4 120 2" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Who it is for */}
        <section className="sec who">
          <div className="wrap">
            <h2 className="rv">Built for the people who get asked the hard questions</h2>
            <ul className="wr rv" data-d="1">
              <li>
                <span className="wr-i">01</span>
                <b>CFOs and finance directors</b>
                <p>who need to know the exposure before the board does</p>
              </li>
              <li>
                <span className="wr-i">02</span>
                <b>Heads of tax</b>
                <p>managing multiple entities, filings, and jurisdictions at once</p>
              </li>
              <li>
                <span className="wr-i">03</span>
                <b>Compliance officers</b>
                <p>who are accountable personally, not just institutionally</p>
              </li>
              <li>
                <span className="wr-i">04</span>
                <b>Internal audit</b>
                <p>that needs evidence it did not have to request</p>
              </li>
              <li>
                <span className="wr-i">05</span>
                <b>Investors and boards</b>
                <p>wanting a clear view of compliance risk across a portfolio</p>
              </li>
            </ul>
          </div>
        </section>

        {/* Closing */}
        <section className="wrap" style={{ paddingBlock: 'var(--sec)' }}>
          <div className="close-card rv" id="close-card">
            <div className="close-deco" aria-hidden="true">
              <span className="corb c1"></span>
              <span className="corb c2"></span>
              <svg className="cwaves" viewBox="0 0 1200 600" preserveAspectRatio="none">
                <path
                  d="M-200 300 Q-100 340 0 300 Q100 260 200 300 Q300 340 400 300 Q500 260 600 300 Q700 340 800 300 Q900 260 1000 300 Q1100 340 1200 300 Q1300 260 1400 300"
                  style={{ '--d': '0.0s' }}
                />
                <path
                  d="M-200 322 Q-100 368 0 322 Q100 276 200 322 Q300 368 400 322 Q500 276 600 322 Q700 368 800 322 Q900 276 1000 322 Q1100 368 1200 322 Q1300 276 1400 322"
                  style={{ '--d': '0.6s' }}
                />
                <path
                  d="M-200 344 Q-100 396 0 344 Q100 292 200 344 Q300 396 400 344 Q500 292 600 344 Q700 396 800 344 Q900 292 1000 344 Q1100 396 1200 344 Q1300 292 1400 344"
                  style={{ '--d': '1.2s' }}
                />
                <path
                  d="M-200 366 Q-100 424 0 366 Q100 308 200 366 Q300 424 400 366 Q500 308 600 366 Q700 424 800 366 Q900 308 1000 366 Q1100 424 1200 366 Q1300 308 1400 366"
                  style={{ '--d': '1.7999999999999998s' }}
                />
                <path
                  d="M-200 388 Q-100 452 0 388 Q100 324 200 388 Q300 452 400 388 Q500 324 600 388 Q700 452 800 388 Q900 324 1000 388 Q1100 452 1200 388 Q1300 324 1400 388"
                  style={{ '--d': '2.4s' }}
                />
                <path
                  d="M-200 410 Q-100 480 0 410 Q100 340 200 410 Q300 480 400 410 Q500 340 600 410 Q700 480 800 410 Q900 340 1000 410 Q1100 480 1200 410 Q1300 340 1400 410"
                  style={{ '--d': '3.0s' }}
                />
                <path
                  d="M-200 432 Q-100 508 0 432 Q100 356 200 432 Q300 508 400 432 Q500 356 600 432 Q700 508 800 432 Q900 356 1000 432 Q1100 508 1200 432 Q1300 356 1400 432"
                  style={{ '--d': '3.5999999999999996s' }}
                />
                <path
                  d="M-200 454 Q-100 536 0 454 Q100 372 200 454 Q300 536 400 454 Q500 372 600 454 Q700 536 800 454 Q900 372 1000 454 Q1100 536 1200 454 Q1300 372 1400 454"
                  style={{ '--d': '4.2s' }}
                />
                <path
                  d="M-200 476 Q-100 564 0 476 Q100 388 200 476 Q300 564 400 476 Q500 388 600 476 Q700 564 800 476 Q900 388 1000 476 Q1100 564 1200 476 Q1300 388 1400 476"
                  style={{ '--d': '4.8s' }}
                />
              </svg>
              <span className="cspot" id="cspot"></span>
            </div>
            <h2>See what your own data is already telling you</h2>
            <p className="lede">
              Book a walkthrough, and we will show you the kind of exposure Tax Intelligence surfaces in a typical
              finance operation, and what it would find in yours.
            </p>
            <div className="close-ctas">
              {' '}
              <a className="pill pill-ink" href="/contact#message">
                Request a Demo{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
              <a className="pill pill-line" href="/contact">
                Contact Sales
              </a>{' '}
            </div>
          </div>
        </section>
      </main>
      <Runtime />
    </>
  )
}
