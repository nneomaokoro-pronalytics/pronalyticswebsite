import type { Metadata } from 'next'
import { SplitHeading } from '@/components/SplitHeading'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'TaxAnchor360 | The Platform for Continuous Compliance' },
  description:
    'TaxAnchor360 handles e-invoicing, VAT reconciliation, ERP integration, and audit readiness in one pipeline. See how continuous compliance works in practice.',
  keywords: [
    'tax compliance platform',
    'TaxAnchor360',
    'e-invoicing software',
    'NRS e-invoicing compliance',
    'VAT reconciliation',
    'ERP integration',
    'audit readiness',
    'continuous compliance',
    'on-premise compliance software',
  ],
  alternates: { canonical: '/taxanchor360' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'TaxAnchor360 | The Platform for Continuous Compliance',
    description:
      'TaxAnchor360 handles e-invoicing, VAT reconciliation, ERP integration, and audit readiness in one pipeline. See how continuous compliance works in practice.',
    url: '/taxanchor360',
  },
}

export default function TaxAnchorPage() {
  return (
    <>
      <main>
        {/* Hero: centred, product rises below */}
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
            <SplitHeading data-split="" data-gold="runs itself" text="TaxAnchor360: compliance that runs itself" />
            <p className="hero-sub fade" style={{ transitionDelay: '.45s' }}>
              From your raw data to the regulator, checked at every step. One platform for e-invoicing, VAT
              reconciliation, ERP integration and audit evidence, so your team stops doing it by hand.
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
                Contact Sales
              </a>{' '}
            </div>
            <div
              className="dash-stage"
              id="dash-stage"
              role="img"
              aria-label="TaxAnchor360 continuous tax and compliance platform"
            >
              <div className="dash" aria-hidden="true">
                <div className="dash-top">
                  <span className="dash-dots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  <b>TaxAnchor360</b>
                  <span className="dash-env">Production</span>
                </div>
                <div className="dash-kpis">
                  <div>
                    <small>Invoices today</small>
                    <b id="k-inv">0</b>
                  </div>
                  <div>
                    <small>Cleared by NRS</small>
                    <b id="k-clr">0%</b>
                  </div>
                  <div>
                    <small>Open exceptions</small>
                    <b id="k-exc">0</b>
                  </div>
                </div>
                <div className="dash-rows" id="dash-rows"></div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. What the platform does: tabbed showcase */}
        <section className="sec wrap" id="does">
          <div className="split-head">
            <h2 className="rv">
              Everything your compliance actually depends on, <span className="gold-t gold-run">in one place</span>
            </h2>
            <p className="lede rv" data-d="1">
              These used to be four separate problems, usually handled by four different spreadsheets. TaxAnchor360 runs
              them as one pipeline.
            </p>
          </div>
          <div className="show">
            <ol className="show-tabs" id="show-tabs">
              <li className="on">
                <button type="button">
                  <span className="st-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 13l2 2 4-4" />
                    </svg>
                  </span>
                  <span>
                    <b>E-invoicing</b>
                    <span className="st-d">
                      Every invoice structured, validated against the regulator's rules and transmitted in real time. In
                      Nigeria that means full NRS compliance, with the IRN and QR code back before your customer sees
                      the document.
                    </span>
                  </span>
                </button>
                <i className="st-bar"></i>
              </li>
              <li id="vat-reconciliation">
                <button type="button">
                  <span className="st-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 12a8 8 0 0 1 14-5.3 M20 12a8 8 0 0 1-14 5.3 M18 3v4h-4 M6 21v-4h4" />
                    </svg>
                  </span>
                  <span>
                    <b>VAT reconciliation</b>
                    <span className="st-d">
                      Your returns matched against what was actually submitted, line by line. Discrepancies surface
                      while they are still small enough to fix quietly.
                    </span>
                  </span>
                </button>
                <i className="st-bar"></i>
              </li>
              <li>
                <button type="button">
                  <span className="st-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M9 7H5v10h4 M15 7h4v10h-4 M8 12h8" />
                    </svg>
                  </span>
                  <span>
                    <b>ERP integration</b>
                    <span className="st-d">
                      We connect to the systems you already run rather than asking you to replace them. Your finance
                      team keeps working the way it works.
                    </span>
                  </span>
                </button>
                <i className="st-bar"></i>
              </li>
              <li id="audit-readiness">
                <button type="button">
                  <span className="st-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4" />
                    </svg>
                  </span>
                  <span>
                    <b>Audit readiness</b>
                    <span className="st-d">
                      Evidence is captured as each transaction happens, not gathered under pressure afterwards. When the
                      notice arrives, your documentation is already complete.
                    </span>
                  </span>
                </button>
                <i className="st-bar"></i>
              </li>
            </ol>
            <div className="show-stage rv" aria-hidden="true">
              <div className="pane on">
                <div className="einv">
                  <div className="einv-h">
                    <div>
                      <small>Invoice</small>
                      <b>INV-2026-4182</b>
                    </div>
                    <span className="tag-ok">Cleared</span>
                  </div>
                  <div className="einv-l">
                    <span>Adeyemi Foods Ltd</span>
                    <span>₦4,381,440</span>
                  </div>
                  <div className="einv-l">
                    <span>VAT 7.5%</span>
                    <span>₦328,608</span>
                  </div>
                  <div className="einv-f">
                    <div className="qr" id="qr"></div>
                    <div>
                      <small>IRN</small>
                      <b>NRS-8F3A21C7-B09E-20261204</b>
                      <small>Validated in 1.8s</small>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pane">
                <table className="recon">
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Return</th>
                      <th>Submitted</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Jul 2026</td>
                      <td>₦12.40M</td>
                      <td>₦12.40M</td>
                      <td>
                        <span className="tag-ok">Matched</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Aug 2026</td>
                      <td>₦9.82M</td>
                      <td>₦9.82M</td>
                      <td>
                        <span className="tag-ok">Matched</span>
                      </td>
                    </tr>
                    <tr className="flag">
                      <td>Sep 2026</td>
                      <td>₦14.06M</td>
                      <td>₦13.91M</td>
                      <td>
                        <span className="tag-warn">₦150K gap</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Oct 2026</td>
                      <td>₦11.27M</td>
                      <td>₦11.27M</td>
                      <td>
                        <span className="tag-ok">Matched</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="pane">
                <div className="erp">
                  <div className="erp-hub">
                    <img src="/assets/pronalytics-mark.svg" alt="" />
                    <b>TaxAnchor360</b>
                  </div>{' '}
                  <span className="erp-n" style={{ '--a': '0deg' }}>
                    SAP
                  </span>
                  <span className="erp-n" style={{ '--a': '60deg' }}>
                    Odoo
                  </span>
                  <span className="erp-n" style={{ '--a': '120deg' }}>
                    NetSuite
                  </span>
                  <span className="erp-n" style={{ '--a': '180deg' }}>
                    Dynamics 365
                  </span>
                  <span className="erp-n" style={{ '--a': '240deg' }}>
                    Sage
                  </span>
                  <span className="erp-n" style={{ '--a': '300deg' }}>
                    QuickBooks
                  </span>{' '}
                </div>
              </div>
              <div className="pane">
                <ol className="trail">
                  <li>
                    <b>Invoice created</b>
                    <span>09:14:02 WAT</span>
                  </li>
                  <li>
                    <b>Validated against NRS schema</b>
                    <span>09:14:03 WAT</span>
                  </li>
                  <li>
                    <b>Submitted, IRN received</b>
                    <span>09:14:04 WAT</span>
                  </li>
                  <li>
                    <b>Matched to VAT return</b>
                    <span>Oct close</span>
                  </li>
                  <li>
                    <b>Evidence pack archived</b>
                    <span>Hash 0x7c1e…a42d</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Product layers */}
        <section className="sec layers">
          <div className="wrap lay2">
            <div>
              <h2 className="rv">Three layers. One platform.</h2>
              <p className="lede rv" data-d="1">
                Every layer has the full feature set. You are choosing how much you run yourself, and how much
                intelligence sits on top.
              </p>
              <ol className="lay-list" id="lay-list">
                <li data-l="0">
                  <button type="button">
                    <span className="ln">01</span>
                    <span>
                      <b>Cloud</b>
                      <span className="ld">
                        Fully managed and hosted by us. Auto-scaling, continuous updates, no infrastructure for your
                        team to maintain. The fastest route to live.
                      </span>
                    </span>
                  </button>
                </li>
                <li data-l="1">
                  <button type="button">
                    <span className="ln">02</span>
                    <span>
                      <b>Enterprise</b>
                      <span className="ld">
                        Dedicated tenant isolation, custom SLAs and full data residency control, deployed on-premises or
                        hybrid. Built for institutions that cannot put this data in a shared environment.
                      </span>
                    </span>
                  </button>
                </li>
                <li data-l="2" className="on">
                  <button type="button">
                    <span className="ln">03</span>
                    <span>
                      <b>Intelligence</b>
                      <span className="ld">
                        Anomaly detection, predictive risk scoring and compliance forecasting across your data. It tells
                        you where the next problem is forming while you can still do something about it.
                      </span>
                    </span>
                  </button>
                </li>
              </ol>{' '}
              <a className="pill pill-line rv" href="/tax-intelligence" style={{ marginTop: '28px' }}>
                Explore Tax Intelligence{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>
            <div className="stack rv" id="stack" data-on="2" aria-hidden="true">
              <div className="plate p0">
                <span>Cloud</span>
                <i></i>
                <i></i>
                <i></i>
              </div>
              <div className="plate p1">
                <span>Enterprise</span>
                <i></i>
                <i></i>
              </div>
              <div className="plate p2">
                <span>Intelligence</span>
                <svg viewBox="0 0 120 40">
                  <path d="M0 32 C20 30 30 22 45 24 S70 10 85 12 S110 4 120 2" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 3. How it works: progress line */}
        <section className="sec wrap">
          <div className="split-head">
            <h2 className="rv">From raw data to regulatory truth</h2>
            <p className="lede rv" data-d="1">
              Six steps, fully automated. Nobody on your team has to touch it.
            </p>
          </div>
          <ol className="flow" id="flow">
            <li>
              <span className="fn">01</span>
              <b>Data ingestion</b>
              <p>Connect your ERPs, banks, POS and source systems.</p>
            </li>
            <li>
              <span className="fn">02</span>
              <b>Validation</b>
              <p>Pre-flight checks and error detection before anything is submitted.</p>
            </li>
            <li>
              <span className="fn">03</span>
              <b>Transformation</b>
              <p>Normalized, classified and enriched into the format the regulator expects.</p>
            </li>
            <li>
              <span className="fn">04</span>
              <b>Submission</b>
              <p>Compliant filing to the Nigeria Revenue Service, with the response captured.</p>
            </li>
            <li>
              <span className="fn">05</span>
              <b>Reconciliation</b>
              <p>Matched, verified and closed off, so nothing is left hanging.</p>
            </li>
            <li>
              <span className="fn">06</span>
              <b>Reporting</b>
              <p>Audit-grade dashboards and reports, ready whenever someone asks.</p>
            </li>{' '}
            <span className="flow-line" aria-hidden="true">
              <i id="flow-fill"></i>
            </span>{' '}
          </ol>
        </section>

        {/* 4. Architecture: dark pipeline */}
        <section className="sec arch">
          <div className="wrap">
            <div className="center-head">
              <h2 className="rv">End-to-end compliance pipeline</h2>
              <p className="lede rv" data-d="1">
                How TaxAnchor360 turns raw financial data into evidence you can defend.
              </p>
            </div>
            <div
              className="pipe rv"
              role="img"
              aria-label="TaxAnchor360 end-to-end compliance pipeline from data sources to audit reporting"
            >
              <svg className="pipe-svg" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
                <path id="pp" d="M40 30 H1160" />
                <circle r="5">
                  <animateMotion dur="4s" repeatCount="indefinite">
                    <mpath href="#pp" />
                  </animateMotion>
                </circle>
                <circle r="5" opacity=".6">
                  <animateMotion dur="4s" begin="1.3s" repeatCount="indefinite">
                    <mpath href="#pp" />
                  </animateMotion>
                </circle>
                <circle r="5" opacity=".35">
                  <animateMotion dur="4s" begin="2.6s" repeatCount="indefinite">
                    <mpath href="#pp" />
                  </animateMotion>
                </circle>
              </svg>
              <div className="pipe-nodes">
                <div className="pn">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
                    </svg>
                  </span>
                  <b>Data sources</b>
                  <small>ERP, banks, POS, APIs</small>
                </div>
                <div className="pn">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 7h16 M4 12h16 M4 17h10" />
                    </svg>
                  </span>
                  <b>Ingestion</b>
                  <small>Connect, extract, queue</small>
                </div>
                <div className="pn">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                    </svg>
                  </span>
                  <b>Validation</b>
                  <small>Schema, rules, pre-flight</small>
                </div>
                <div className="pn">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 12 20 4l-6 16-3-7z M11 13l9-9" />
                    </svg>
                  </span>
                  <b>Submission</b>
                  <small>Regulator filing and acknowledgement</small>
                </div>
                <div className="pn">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 12h4l3-7 4 14 3-7h4" />
                    </svg>
                  </span>
                  <b>Intelligence</b>
                  <small>Anomaly detection, prediction, scoring</small>
                </div>
                <div className="pn pn-end">
                  <span className="pi">
                    <svg viewBox="0 0 24 24">
                      <path d="M3 20h18 M6 16v-5 M11 16V7 M16 16v-8" />
                    </svg>
                  </span>
                  <b>Dashboard</b>
                  <small>Reports, alerts, audit trail</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Integrations */}
        <section className="sec int-sec" id="erp-integrations">
          <div className="wrap">
            <div className="int">
              <div>
                <h2 className="rv">It connects to everything you already use</h2>
                <p className="lede rv" data-d="1">
                  API-first, with pre-built connectors for the ERPs, accounting systems, banks and payment processors
                  your team already uses. We are an official Odoo partner.
                </p>{' '}
                <a className="pill pill-line rv" data-d="2" href="#" style={{ marginTop: '28px' }}>
                  View all integrations{' '}
                  <span className="ar">
                    <svg viewBox="0 0 24 24">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </a>{' '}
              </div>
              <div className="int-cats">
                <div className="ic rv">
                  <small>ERP and accounting</small>
                  <ul className="chips">
                    <li>SAP</li>
                    <li>Oracle NetSuite</li>
                    <li>Microsoft Dynamics 365</li>
                    <li className="hl">Odoo</li>
                    <li>Zoho</li>
                    <li>Xero</li>
                    <li>Sage</li>
                    <li>QuickBooks</li>
                  </ul>
                </div>
                <div className="ic rv" data-d="1">
                  <small>Payments and banking</small>
                  <p>Nigerian payment processors and core banking systems</p>
                </div>
                <div className="ic rv" data-d="2">
                  <small>Custom</small>
                  <p>Anything else, through our API</p>
                  <pre className="code">
                    <span>POST</span> /v1/invoices &#123; "buyer_tin": "…", "lines": [ … ] &#125;{' '}
                    <span className="ok">201</span> &#123; "irn": "NRS-…", "status": "cleared" &#125;
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Deployment */}
        <section className="sec deploy">
          <div className="wrap">
            <div className="split-head">
              <h2 className="rv">Deploy it your way</h2>
              <p className="lede rv" data-d="1">
                Full cloud convenience or complete isolation. TaxAnchor360 adapts to your infrastructure, not the other
                way around.
              </p>
            </div>
            <div className="dep">
              <article className="dc rv">
                <span className="dc-i">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5 4.75 4.75 0 0 1 17.5 18z" />
                  </svg>
                </span>
                <h3>SaaS</h3>
                <p>Fully managed, zero overhead, auto-scaling. Live in days rather than months.</p>
              </article>
              <article className="dc rv" data-d="1">
                <span className="dc-i">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5 4.75 4.75 0 0 1 17.5 18z M10 14h4v-3h-4z M11 11V9.5a1 1 0 0 1 2 0V11" />
                  </svg>
                </span>
                <h3>Private cloud</h3>
                <p>Dedicated, isolated tenancy. Your environment, our operations.</p>
              </article>
              <article className="dc rv" data-d="2">
                <span className="dc-i">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 14h8v6H4z M6 17h.01 M13 9a3.5 3.5 0 0 1 6.8-.6A3 3 0 0 1 19 14h-4 M12 17h4" />
                  </svg>
                </span>
                <h3>Hybrid</h3>
                <p>Cloud where it helps, on-premise where it has to be.</p>
              </article>
              <article className="dc rv" data-d="3">
                <span className="dc-i">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01 M12 7h4 M12 17h4" />
                  </svg>
                </span>
                <h3>On-premise</h3>
                <p>
                  Everything inside your own data centre, under your own control. For organizations whose data is not
                  permitted to leave the building.
                </p>
              </article>
            </div>
            <p className="dep-note rv">
              On-premise and hybrid matter more than vendors admit. Many regulated institutions across Africa cannot put
              financial data in someone else's cloud, and that decides what they can buy.
            </p>
          </div>
        </section>

        {/* 7. Services */}
        <section className="sec svc-sec">
          <div className="wrap">
            <div className="center-head">
              <h2 className="rv">Beyond software. People who stay.</h2>
              <p className="lede rv" data-d="1">
                A platform nobody is confident using is not really implemented. These come with it.
              </p>
            </div>
            <div className="svc">
              <article className="sv1 rv">
                <div className="sv-vis" aria-hidden="true">
                  <div className="chat">
                    <p className="cm in">Our VAT return is off by ₦150K for September.</p>
                    <p className="cm out">Found it: two credit notes posted after cut-off. Fix is ready to review.</p>
                    <span className="typing">
                      <i></i>
                      <i></i>
                      <i></i>
                    </span>
                  </div>
                </div>
                <div>
                  <span className="sv-k">Assist</span>
                  <p>
                    Hands-on compliance support from specialists who know the regimes you operate under, not a ticket
                    queue.
                  </p>
                </div>
              </article>
              <article className="sv1 rv" data-d="1">
                <div className="sv-vis" aria-hidden="true">
                  <div className="course">
                    <div className="cr">
                      <span>E-invoicing essentials</span>
                      <b>100%</b>
                      <i style={{ '--w': '100%' }}></i>
                    </div>
                    <div className="cr">
                      <span>VAT reconciliation</span>
                      <b>72%</b>
                      <i style={{ '--w': '72%' }}></i>
                    </div>
                    <div className="cr">
                      <span>Audit readiness</span>
                      <b>40%</b>
                      <i style={{ '--w': '40%' }}></i>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="sv-k">Enablement</span>
                  <p>Training, workshops and certification for your compliance team, delivered on-site or online.</p>
                </div>
              </article>
              <article className="sv1 rv" data-d="2">
                <div className="sv-vis" aria-hidden="true">
                  <div className="mods">
                    <span className="mod m1">ERP connector</span>
                    <span className="mod m2">Custom report</span>
                    <span className="mod m3">Bank feed</span>
                    <span className="mod core">
                      <img src="/assets/pronalytics-mark.svg" alt="" />
                      TaxAnchor360
                    </span>
                  </div>
                </div>
                <div>
                  <span className="sv-k">Studio</span>
                  <p>
                    Custom integrations, bespoke modules and engineering for environments that do not fit a standard
                    build.
                  </p>
                </div>
              </article>
            </div>
            <div className="center-cta rv">
              {' '}
              <a className="pill pill-line" href="/capacity-building">
                Explore Capacity Building{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
              <a className="pill pill-line" href="/contact">
                Explore Technical Partner{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>
          </div>
        </section>

        {/* 8. Credibility */}
        <section className="sec cred">
          <div className="wrap cred-grid">
            <div>
              {' '}
              <span className="nrs rv">
                <svg viewBox="0 0 24 24">
                  <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                </svg>
                NRS accredited System Integrator
              </span>{' '}
              <h2 className="rv">
                Proven against a <span className="gold-t gold-run">live national mandate</span>
              </h2>
            </div>
            <div className="cred-body">
              <p className="rv">
                Pronalytics is an accredited System Integrator for the Nigeria Revenue Service, listed on the NRS
                service providers directory. TaxAnchor360 is the platform we deliver that with.
              </p>
              <p className="rv">
                NRS e-invoicing is enforced, phased by turnover, with penalties already being applied. Banks, fintechs,
                manufacturers, exporters and government contractors run their invoicing through us.
              </p>
              <p className="rv cred-strong">
                That is the standard the platform was built to survive, and it travels to every other market you operate
                in.
              </p>
            </div>
          </div>
          <div className="wrap">
            <ul className="certs rv">
              <li>
                <img src="/assets/badges/iso27001.png" alt="" />
                <span>ISO 27001 certified</span>
              </li>
              <li>
                <img src="/assets/badges/ndpa.png" alt="" />
                <span>NDPC certified under the Nigeria Data Protection Act 2023</span>
              </li>
              <li>
                <img src="/assets/badges/vapt.png" alt="" />
                <span>VAPT tested</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Closing */}
        <section className="wrap" style={{ paddingBottom: 'var(--sec)' }}>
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
            <h2>
              Ready to stop managing compliance <span className="gold-t gold-run">by hand</span>?
            </h2>
            <p className="lede">
              Book a 30-minute walkthrough. We will map how your invoicing and reporting work today, show you where
              TaxAnchor360 would sit, and tell you honestly what it would take to get you live.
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
