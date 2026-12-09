import type { Metadata } from 'next'
import { SplitHeading } from '@/components/SplitHeading'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'Pan-African Compliance & E-Invoicing Solutions | Pronalytics' },
  description:
    'Simplify compliance across Africa with Pronalytics. From e-invoicing and tax reporting to VAT reconciliation, regulatory integration and compliance intelligence, we help businesses stay compliant, audit-ready and ready to grow.',
  keywords: [
    'compliance across Africa',
    'continuous compliance',
    'NRS e-invoicing compliance',
    'e-invoicing Nigeria',
    'NRS System Integrator',
    'tax compliance software',
    'VAT reconciliation',
    'audit readiness',
    'TaxAnchor360',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'Pan-African Compliance & E-Invoicing Solutions | Pronalytics',
    description:
      'Simplify compliance across Africa with Pronalytics. From e-invoicing and tax reporting to VAT reconciliation, regulatory integration and compliance intelligence, we help businesses stay compliant, audit-ready and ready to grow.',
    url: '/',
  },
}

export default function HomePage() {
  return (
    <>
      <main>
        {/* Hero */}
        <section className="hero v-stage" id="hero">
          <div className="hero-deco" aria-hidden="true">
            <span className="orb o1"></span>
            <span className="orb o2"></span>
            <span className="grid"></span>
            <span className="spot" id="hero-spot"></span>
            <span className="stars"></span>
            <span className="beam bm1"></span>
            <span className="beam bm2"></span>
            <span className="grain"></span>
            <span className="vphoto"></span>
            <span className="vmesh"></span>
            <span className="vstage"></span>
            <span className="cross" style={{ left: 'calc(50% - 6px - 448px)', top: '112px' }}></span>
            <span className="cross" style={{ left: 'calc(50% - 6px + 448px)', top: '112px' }}></span>
            <span className="cross" style={{ left: 'calc(50% - 6px - 448px)', top: '448px' }}></span>
            <span className="cross" style={{ left: 'calc(50% - 6px + 448px)', top: '448px' }}></span>
          </div>
          <div className="wrap">
            <SplitHeading
              data-split=""
              data-gold="across Africa,"
              data-break="Africa,"
              text="Compliance across Africa, handled for you"
              delay={0.12}
            />
            <p className="hero-sub hero-fade" style={{ transitionDelay: '.45s' }}>
              E-invoicing, tax reporting, reconciliation and audit-ready records, across African markets. Technology
              plus the people to make it work, so compliance stops slowing you down and starts earning trust.
            </p>
            <div className="hero-ctas hero-fade" style={{ transitionDelay: '.6s' }}>
              {' '}
              <a className="pill pill-white" href="/contact#message">
                Request a Demo{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
              <a className="pill pill-glass" href="/taxanchor360">
                Explore TaxAnchor360
              </a>{' '}
            </div>
            <div
              className="stage-h"
              id="stage-h"
              role="img"
              aria-label="Pronalytics compliance support for organizations across Africa"
            >
              <div className="ph ph-1 uc">
                <div className="uc-top">
                  <span className="uc-l">VAT recovered</span>
                  <span className="uc-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 17l5-5 4 4 7-8 M15 8h5v5" />
                    </svg>
                  </span>
                </div>
                <p className="uc-v" id="vat-v">
                  ₦0.0M
                </p>
                <p className="uc-s">
                  <span className="uc-up">87%</span> of claimable input VAT
                </p>
                <div className="uc-bar">
                  <i></i>
                </div>
                <div className="spark">
                  <svg viewBox="0 0 170 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#4082D2" stopOpacity=".28" />
                        <stop offset="1" stopColor="#4082D2" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      className="ar"
                      d="M0 64 C20 60 30 50 48 52 S80 40 96 34 S130 30 144 18 S162 10 170 8 V80 H0Z"
                    />
                    <path className="ln" d="M0 64 C20 60 30 50 48 52 S80 40 96 34 S130 30 144 18 S162 10 170 8" />
                    <circle className="pt" cx="170" cy="8" r="4" />
                  </svg>
                </div>
              </div>
              <div className="ph ph-2 uc uc-dark">
                <div className="uc-top">
                  <span className="uc-l">IRN issued</span>
                  <span className="uc-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z" />
                    </svg>
                  </span>
                </div>
                <div className="qr-tile">
                  <div className="qr-big" id="qr-big"></div>
                </div>
                <p className="uc-code">8F3A-21C7-B09E</p> <span className="uc-ok">submitted</span>{' '}
              </div>
              <div className="ph ph-3 uc">
                <div className="uc-top">
                  <span className="uc-l">Submissions</span>
                  <span className="uc-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 20h16 M7 16v-5 M12 16V7 M17 16v-8" />
                    </svg>
                  </span>
                </div>
                <p className="uc-v" id="sub-v">
                  0
                </p>
                <p className="uc-s">
                  <span className="uc-up">+24%</span> this week
                </p>
                <div className="mbars">
                  <span className="mtip">312</span>
                  <i style={{ '--h': '42%' }}></i>
                  <i style={{ '--h': '58%' }}></i>
                  <i style={{ '--h': '48%' }}></i>
                  <i style={{ '--h': '72%' }}></i>
                  <i style={{ '--h': '64%' }}></i>
                  <i style={{ '--h': '84%' }}></i>
                  <i style={{ '--h': '100%' }}></i>
                </div>
              </div>
              <div className="ph ph-4 uc">
                <div className="uc-top">
                  <span className="uc-l">Certified</span>
                  <span className="uc-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                    </svg>
                  </span>
                </div>
                <ul className="certs">
                  <li>
                    <img src="/assets/badges/iso27001.png" alt="" />
                    ISO 27001
                    <svg viewBox="0 0 24 24">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </li>
                  <li>
                    <img src="/assets/badges/ndpa.png" alt="" />
                    NDPC
                    <svg viewBox="0 0 24 24">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </li>
                  <li>
                    <img src="/assets/badges/vapt.png" alt="" />
                    VAPT
                    <svg viewBox="0 0 24 24">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </li>
                </ul>
              </div>
              <div className="panel">
                <div className="live-head">
                  <b>NRS e-invoicing</b>
                </div>
                <div className="live-rows" id="live-rows"></div>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap proof-wrap">
          <ul className="proof">
            <li className="rv">
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                </svg>
              </span>
              <span>Accredited System Integrator for Nigeria's national e-invoicing platform</span>
            </li>
            <li className="rv" data-d="1">
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2" />
                </svg>
              </span>
              <span>ISO 27001 certified, NDPC certified, VAPT tested</span>
            </li>
            <li className="rv" data-d="2">
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5 4.75 4.75 0 0 1 17.5 18z M9 14h6" />
                </svg>
              </span>
              <span>Runs as SaaS, private cloud, hybrid, or on your own data centre</span>
            </li>
          </ul>
        </section>

        {/* Client logo strip */}
        <section className="logos" id="logos" aria-label="Trusted by">
          {' '}
          <span className="tagpill rv">Trusted by</span>{' '}
          <div className="marquee rv" data-d="1">
            <div className="track" id="track">
              {' '}
              <img src="/assets/clients/moniepoint.png" alt="Moniepoint" />{' '}
              <img src="/assets/clients/baker-tilly.png" alt="Baker Tilly" />{' '}
              <img src="/assets/clients/abbey-mortgage.png" alt="Abbey Mortgage Bank" />{' '}
              <img src="/assets/clients/irecharge.png" alt="iRecharge" />{' '}
              <img src="/assets/clients/sika.png" alt="Sika" /> <img src="/assets/clients/lekoil.png" alt="Lekoil" />{' '}
              <img src="/assets/clients/gashub.png" alt="GasHub" />{' '}
              <img src="/assets/clients/basefluid.png" alt="Basefluid Exchanges" />{' '}
              <img src="/assets/clients/ab-microfinance.png" alt="AB Microfinance Bank Nigeria" />{' '}
              <img src="/assets/clients/erl-telecoms.png" alt="ERL Telecoms Services" />{' '}
            </div>
          </div>
        </section>

        {/* Section 1: Why this matters now */}
        <section className="why-band" id="why">
          <div className="sec why wrap">
            <div className="why-grid">
              <div>
                <p className="eyebrow rv">Why this matters now</p>
                <h2 data-words="">
                  The rules changed. You can no longer explain an invoice{' '}
                  <span className="gold-t gold-run">after the fact</span>.
                </h2>
              </div>
              <div className="why-body">
                <p className="rv">
                  Tax authorities across Africa now check your invoices before your customer ever sees them. Nigeria,
                  Benin, Niger and Burkina Faso already work this way. More are coming.
                </p>
                <p className="rv" data-d="1">
                  For most finance teams, that lands as one more thing to worry about. It does not have to be.
                </p>
                <p className="rv" data-d="2">
                  Validate every record as it is created, and the audit notice stops being an emergency. The VAT you are
                  owed comes back. When a regulator, lender or partner asks you to prove something, you can, in minutes.
                </p>
                <p className="rv" data-d="3">That is the difference we build, and it is the whole reason we exist.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: What we do */}
        <section className="sec" id="what-we-do" style={{ paddingTop: '0' }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow rv">What we do</p>
                <h2 className="rv" style={{ maxWidth: '22ch' }}>
                  Software, plus the people to make it stick
                </h2>
                <p className="lede rv" data-d="1">
                  Compliance usually breaks in the gap between the system and the team using it. We cover both sides of
                  that gap.
                </p>
              </div>{' '}
              <a className="pill pill-line pill-sm rv" data-d="2" href="/taxanchor360">
                Explore our products and services{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>

            <div className="bento">
              {' '}
              <a className="b b-8 b-ta rv" href="/taxanchor360">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <div className="txt">
                  <h3>TaxAnchor360</h3>
                  <p>
                    One pipeline from your raw data to the regulator. E-invoicing, VAT reconciliation, ERP integration
                    and audit evidence, with nobody on your team rekeying anything.
                  </p>
                </div>
                <div className="pipe" aria-hidden="true">
                  <div className="pipe-ui">
                    <svg viewBox="0 0 480 110" preserveAspectRatio="xMidYMid meet">
                      <path id="rail" className="rail" d="M44 55 H436" />
                      <g>
                        <rect className="node" x="14" y="25" width="60" height="60" rx="16" />
                        <path className="node-ic" d="M32 44h24v22H32z M32 51h24 M40 44v22" />
                        <rect className="node" x="144" y="25" width="60" height="60" rx="16" />
                        <path className="node-ic" d="M163 55l7 7 13-14" />
                        <rect className="node" x="274" y="25" width="60" height="60" rx="16" />
                        <path className="node-ic" d="M292 47h24 M292 55h24 M292 63h16" />
                        <rect className="node-end" x="404" y="25" width="60" height="60" rx="16" />
                        <path
                          className="node-end-ic"
                          d="M434 40 422 45v9c0 7 5 12 12 15 7-3 12-8 12-15v-9z M428 55l4 4 8-8"
                        />
                      </g>
                      <circle className="pkt" r="5">
                        <animateMotion
                          dur="3.2s"
                          repeatCount="indefinite"
                          keyPoints="0;1"
                          keyTimes="0;1"
                          calcMode="spline"
                          keySplines=".5 0 .5 1"
                        >
                          <mpath href="#rail" />
                        </animateMotion>
                      </circle>
                      <circle className="pkt" r="5" opacity=".5">
                        <animateMotion
                          dur="3.2s"
                          begin="1.6s"
                          repeatCount="indefinite"
                          keyPoints="0;1"
                          keyTimes="0;1"
                          calcMode="spline"
                          keySplines=".5 0 .5 1"
                        >
                          <mpath href="#rail" />
                        </animateMotion>
                      </circle>
                    </svg>
                  </div>
                </div>{' '}
              </a>{' '}
              <a className="b b-4 b-ti rv" data-d="1" href="/tax-intelligence">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <h3>Tax Intelligence</h3>
                <p>
                  See your tax position before a regulator does. Monitoring and analytics that surface problems while
                  you can still fix them quietly.
                </p>
                <div className="chart" aria-hidden="true">
                  <svg viewBox="0 0 300 170" preserveAspectRatio="none">
                    <g className="grid">
                      <line x1="0" y1="42" x2="300" y2="42" />
                      <line x1="0" y1="85" x2="300" y2="85" />
                      <line x1="0" y1="128" x2="300" y2="128" />
                    </g>
                    <rect
                      className="bar"
                      x="8"
                      y="96"
                      width="26"
                      height="74"
                      rx="6"
                      style={{ transitionDelay: '.05s' }}
                    />
                    <rect
                      className="bar"
                      x="50"
                      y="80"
                      width="26"
                      height="90"
                      rx="6"
                      style={{ transitionDelay: '.1s' }}
                    />
                    <rect
                      className="bar"
                      x="92"
                      y="104"
                      width="26"
                      height="66"
                      rx="6"
                      style={{ transitionDelay: '.15s' }}
                    />
                    <rect
                      className="bar"
                      x="134"
                      y="70"
                      width="26"
                      height="100"
                      rx="6"
                      style={{ transitionDelay: '.2s' }}
                    />
                    <rect
                      className="bar"
                      x="176"
                      y="88"
                      width="26"
                      height="82"
                      rx="6"
                      style={{ transitionDelay: '.25s' }}
                    />
                    <rect
                      className="bar"
                      x="218"
                      y="56"
                      width="26"
                      height="114"
                      rx="6"
                      style={{ transitionDelay: '.3s' }}
                    />
                    <rect
                      className="bar"
                      x="260"
                      y="40"
                      width="26"
                      height="130"
                      rx="6"
                      style={{ transitionDelay: '.35s' }}
                    />
                    <path
                      className="ln"
                      d="M21 110 C40 98 50 92 63 94 S95 120 105 116 S135 82 147 80 S180 104 189 100 S220 66 231 64 S262 46 273 30"
                    />
                    <circle className="flag-ring" cx="273" cy="30" r="5" />
                    <circle className="flag" cx="273" cy="30" r="5" />
                  </svg>
                </div>{' '}
              </a>{' '}
              <a className="b b-4 b-sv rv" href="/aml">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <span className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                  </svg>
                </span>{' '}
                <h3>AML</h3>
                <p>
                  Financial crime compliance for regulated institutions, built to the same standards your supervisor is
                  measured against.
                </p>{' '}
              </a>{' '}
              <a className="b b-4 b-sv rv" data-d="1" href="/kyc">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <span className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7 M16 11l2 2 4-4" />
                  </svg>
                </span>{' '}
                <h3>KYC</h3>
                <p>
                  Onboard customers properly the first time, with due diligence that holds up when someone examines it.
                </p>{' '}
              </a>{' '}
              <a className="b b-4 b-sv rv" data-d="2" href="/audit">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <span className="ico">
                  <svg viewBox="0 0 24 24">
                    <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4" />
                  </svg>
                </span>{' '}
                <h3>Audit</h3>
                <p>
                  Walk into an examination with your evidence already assembled. No scramble, no gaps, no late nights.
                </p>{' '}
              </a>{' '}
              <a className="b b-7 b-cb rv" href="/capacity-building">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <div className="cb-ui" id="cb-ui" aria-hidden="true">
                  <ul className="cb-list">
                    <li>
                      <span className="cm-n">01</span>
                      <span className="cm-t">E-invoicing essentials</span>
                      <span className="cm-bar">
                        <i></i>
                      </span>
                      <b>0%</b>
                    </li>
                    <li>
                      <span className="cm-n">02</span>
                      <span className="cm-t">VAT reconciliation</span>
                      <span className="cm-bar">
                        <i></i>
                      </span>
                      <b>0%</b>
                    </li>
                    <li>
                      <span className="cm-n">03</span>
                      <span className="cm-t">AML and KYC basics</span>
                      <span className="cm-bar">
                        <i></i>
                      </span>
                      <b>0%</b>
                    </li>
                    <li>
                      <span className="cm-n">04</span>
                      <span className="cm-t">Audit readiness</span>
                      <span className="cm-bar">
                        <i></i>
                      </span>
                      <b>0%</b>
                    </li>
                  </ul>
                </div>
                <h3>Capacity Building</h3>
                <p>
                  Training for your compliance team, on-site or online, plus one-to-one support for the people who
                  actually carry the obligation.
                </p>{' '}
              </a>{' '}
              <a className="b b-5 b-tp rv" data-d="1" href="/contact">
                {' '}
                <span className="more">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>{' '}
                <div className="blocks" id="blocks" aria-hidden="true"></div>
                <h3>Technical Partner</h3>
                <p>
                  Need something built that does not exist yet? We build it to your requirements, inside your
                  environment.
                </p>{' '}
              </a>{' '}
            </div>
          </div>
        </section>

        {/* Section 3: West Africa as proof */}
        <section className="sec wa">
          <div className="wrap wa-grid">
            <div>
              <h2 className="rv">
                <span className="gold-t gold-run">West Africa</span> is where we proved it
              </h2>
              <div className="wa-body">
                <p className="rv" data-d="1">
                  We proved this in Nigeria, one of Africa's most complex regulatory environments. As an accredited
                  System Integrator for the Nigeria Revenue Service, we connect businesses to the national platform,
                  validate invoices and automate submissions.
                </p>
                <p className="rv" data-d="2">
                  That expertise now extends across West Africa and the wider continent, covering regulatory
                  integration, cross-border tax rules, e-invoicing mandates and continuous compliance intelligence, so
                  you can operate with confidence wherever you trade.
                </p>
              </div>{' '}
              <a className="pill pill-white rv" data-d="3" href="/contact">
                See how compliance works in your region{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>
            <div className="wa-photo rv" data-d="1">
              <img
                src="/assets/west-africa.jpg"
                alt="NRS e-invoicing compliance for Nigerian businesses"
                loading="lazy"
                data-parallax=""
                style={{ objectPosition: '55% 50%' }}
              />
            </div>
          </div>
        </section>

        {/* Section 4: Sectors */}
        <section className="sec wrap">
          <div className="sec-head sec-head-c">
            <div>
              <h2 className="rv" style={{ maxWidth: '18ch' }}>
                What staying compliant looks like in your world
              </h2>
              <p className="lede rv" data-d="1">
                The obligation lands differently depending on who you are. So does the help that works.
              </p>
            </div>{' '}
            <a className="pill pill-line pill-sm rv" data-d="2" href="/contact">
              Find your sector{' '}
              <span className="ar">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </a>{' '}
          </div>
          <div className="sectors rv" id="sectors">
            <article className="sector is-open" tabIndex={0}>
              <img src="/assets/sectors/public.jpg" alt="" loading="lazy" />
              <span className="sector-n">01</span>
              <div className="sector-in">
                <h3>Public sector</h3>
                <p>
                  Records your oversight bodies can check for themselves, without your team assembling anything first.
                </p>
              </div>
            </article>
            <article className="sector" tabIndex={0}>
              <img src="/assets/sectors/private.jpg" alt="" loading="lazy" />
              <span className="sector-n">02</span>
              <div className="sector-in">
                <h3>Private sector</h3>
                <p>
                  Invoicing and tax reporting that never holds up a shipment, a payment or a deal you have already won.
                </p>
              </div>
            </article>
            <article className="sector" tabIndex={0}>
              <img src="/assets/sectors/investors.jpg" alt="" loading="lazy" />
              <span className="sector-n">03</span>
              <div className="sector-in">
                <h3>Investors</h3>
                <p>Know what compliance risk is sitting in your portfolio before diligence finds it for you.</p>
              </div>
            </article>
            <article className="sector" tabIndex={0}>
              <img src="/assets/sectors/startups.jpg" alt="" loading="lazy" />
              <span className="sector-n">04</span>
              <div className="sector-in">
                <h3>Startups</h3>
                <p>
                  Get this right while you are small, so it never costs you a raise or your first enterprise contract.
                </p>
              </div>
            </article>
            <article className="sector" tabIndex={0}>
              <img src="/assets/sectors/nonprofits.jpg" alt="" loading="lazy" />
              <span className="sector-n">05</span>
              <div className="sector-in">
                <h3>Non-profits</h3>
                <p>Reporting clean enough to satisfy your donors, your board and the regulator at the same time.</p>
              </div>
            </article>
          </div>
        </section>

        {/* Section 5: How it works */}
        <div className="how-track" id="how-track">
          <section className="sec how">
            <div className="wrap">
              <div className="how-head">
                <div>
                  <p className="eyebrow rv">How it works</p>
                  <h2 className="rv">From raw data to regulatory truth</h2>
                </div>
                <p className="lede rv" data-d="1">
                  Seven steps, fully automated. Turning your business data into validated, actionable compliance
                  intelligence.
                </p>
              </div>
              <ol className="tabs rv" id="tabs" role="tablist" aria-label="How it works steps">
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="0"
                    data-t="Data ingestion"
                    data-p="Connect your ERPs, banks, POS and source systems."
                    data-ic="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"
                  >
                    <small>01</small>
                    <b>Data ingestion</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="1"
                    data-t="Validation"
                    data-p="Pre-flight checks and error detection before anything is submitted."
                    data-ic="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5"
                  >
                    <small>02</small>
                    <b>Validation</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="2"
                    data-t="Transformation"
                    data-p="Normalized, classified and enriched into the format the regulator expects."
                    data-ic="M4 7h11 M4 12h16 M4 17h8 M17 4l3 3-3 3"
                  >
                    <small>03</small>
                    <b>Transformation</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="3"
                    data-t="Submission"
                    data-p="Compliant filing to the Nigeria Revenue Service, with the response captured."
                    data-ic="M4 12 20 4l-6 16-3-7z M11 13l9-9"
                  >
                    <small>04</small>
                    <b>Submission</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="4"
                    data-t="Reconciliation"
                    data-p="Matched, verified and closed off, so nothing is left hanging."
                    data-ic="M7 7h10v10H7z M3 12h4 M17 12h4 M12 3v4 M12 17v4"
                  >
                    <small>05</small>
                    <b>Reconciliation</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="5"
                    data-t="Reporting"
                    data-p="Audit-grade dashboards and reports, ready whenever someone asks."
                    data-ic="M4 20h16 M7 16v-5 M12 16V7 M17 16v-8"
                  >
                    <small>06</small>
                    <b>Reporting</b>
                  </button>
                </li>
                <li>
                  <button
                    className="tab"
                    type="button"
                    data-i="6"
                    data-t="Intelligence"
                    data-p="Turn compliance data into business intelligence, uncovering insights, predicting risks and empowering smarter, data-driven decisions."
                    data-ic="M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"
                  >
                    <small>07</small>
                    <b>Intelligence</b>
                  </button>
                </li>
              </ol>

              <ol className="how-list">
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
                    </svg>
                  </span>
                  <div>
                    <small>01</small>
                    <h3>Data ingestion</h3>
                    <p>Connect your ERPs, banks, POS and source systems.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5" />
                    </svg>
                  </span>
                  <div>
                    <small>02</small>
                    <h3>Validation</h3>
                    <p>Pre-flight checks and error detection before anything is submitted.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 7h11 M4 12h16 M4 17h8 M17 4l3 3-3 3" />
                    </svg>
                  </span>
                  <div>
                    <small>03</small>
                    <h3>Transformation</h3>
                    <p>Normalized, classified and enriched into the format the regulator expects.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 12 20 4l-6 16-3-7z M11 13l9-9" />
                    </svg>
                  </span>
                  <div>
                    <small>04</small>
                    <h3>Submission</h3>
                    <p>Compliant filing to the Nigeria Revenue Service, with the response captured.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M7 7h10v10H7z M3 12h4 M17 12h4 M12 3v4 M12 17v4" />
                    </svg>
                  </span>
                  <div>
                    <small>05</small>
                    <h3>Reconciliation</h3>
                    <p>Matched, verified and closed off, so nothing is left hanging.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M4 20h16 M7 16v-5 M12 16V7 M17 16v-8" />
                    </svg>
                  </span>
                  <div>
                    <small>06</small>
                    <h3>Reporting</h3>
                    <p>Audit-grade dashboards and reports, ready whenever someone asks.</p>
                  </div>
                </li>
                <li className="hl rv">
                  <span className="hl-dot">
                    <svg viewBox="0 0 24 24">
                      <path d="M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
                    </svg>
                  </span>
                  <div>
                    <small>07</small>
                    <h3>Intelligence</h3>
                    <p>
                      Turn compliance data into business intelligence, uncovering insights, predicting risks and
                      empowering smarter, data-driven decisions.
                    </p>
                  </div>
                </li>
              </ol>
              <div className="how-panel rv" id="how-panel">
                <div className="hp-swap" id="hp-swap" aria-live="polite">
                  <p className="hp-n" id="hp-n">
                    01<small> / 07</small>
                  </p>
                  <h3 className="hp-t" id="hp-t">
                    Data ingestion
                  </h3>
                  <p className="hp-p" id="hp-p">
                    Connect your ERPs, banks, POS and source systems.
                  </p>
                </div>
                <div className="hp-vis" aria-hidden="true">
                  <svg className="ring" viewBox="0 0 100 100">
                    <circle className="bg" cx="50" cy="50" r="46" />
                    <circle className="fg" id="hp-ring" cx="50" cy="50" r="46" />
                  </svg>
                  <div className="seg" id="hp-seg"></div>
                  <div className="mid">
                    <span>
                      <svg viewBox="0 0 24 24">
                        <path
                          id="hp-ic"
                          d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Section 6: Credibility */}
        <section className="sec cred wrap">
          <h2 className="rv">Built for organizations that cannot afford to get this wrong</h2>
          <div className="badges rv" data-d="1">
            {' '}
            <span>
              <img src="/assets/badges/iso27001.png" alt="ISO 27001 certified" />
            </span>{' '}
            <span>
              <img src="/assets/badges/ndpa.png" alt="NDPC certified" />
            </span>{' '}
            <span>
              <img src="/assets/badges/vapt.png" alt="VAPT tested" />
            </span>{' '}
          </div>
          <ul className="cred-grid">
            <li className="rv">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>
                Accredited by the Nigeria Revenue Service as a System Integrator, delivering against a live national
                mandate
              </span>
            </li>
            <li className="rv" data-d="1">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>ISO 27001 certified for information security management</span>
            </li>
            <li className="rv">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>NDPC certified under the Nigeria Data Protection Act 2023</span>
            </li>
            <li className="rv" data-d="1">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>VAPT tested for vulnerability and penetration resilience</span>
            </li>
            <li className="rv" data-d="2">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>Official Odoo ERP partner, with pre-built connectors for major ERP and accounting systems</span>
            </li>
            <li className="rv">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>
                Deployment that fits your constraints, including fully on-premises if your data cannot leave the
                building
              </span>
            </li>
            <li className="rv" data-d="1">
              <span className="chk">
                <svg viewBox="0 0 24 24">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span>Offices in Lagos, London and Dublin</span>
            </li>
          </ul>
        </section>

        {/* Closing CTA */}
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
              Get <span className="gold-t gold-run">clarity</span> on your compliance position
            </h2>
            <p className="lede">Thirty minutes, your current setup, and an honest read on where you stand.</p>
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
              <a className="pill pill-line" href="/contact" style={{ paddingRight: '24px' }}>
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
