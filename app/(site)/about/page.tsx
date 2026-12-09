import type { Metadata } from 'next'
import { SplitHeading } from '@/components/SplitHeading'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'About Pronalytics | Pan-African Compliance & Financial Intelligence' },
  description:
    'Discover Pronalytics, building intelligent compliance infrastructure, financial technology and data intelligence solutions to help businesses navigate regulatory requirements and grow across Africa.',
  keywords: [
    'Pan-African compliance',
    'Compliance across Africa',
    'Compliance infrastructure',
    'Financial data intelligence',
    'E-invoicing solutions Africa',
    'Regulatory technology',
    'NRS System Integrator',
    'Financial operations automation',
    'Enterprise compliance solutions',
    'Tax compliance software',
    'Financial analytics and reporting',
    'Digital transformation Africa',
    'Continuous compliance',
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'About Pronalytics | Pan-African Compliance & Financial Intelligence',
    description:
      'Discover Pronalytics, building intelligent compliance infrastructure, financial technology and data intelligence solutions to help businesses navigate regulatory requirements and grow across Africa.',
    url: '/about',
  },
}

export default function AboutPage() {
  return (
    <>
      <main>
        {/* Hero: dark, glowing horizon */}
        <section className="hero" id="hero" data-horizon=".6" data-cards-from=".62">
          <canvas
            className="hz"
            id="hz"
            role="img"
            aria-label="Pronalytics team building compliance infrastructure and financial intelligence solutions across Africa."
          ></canvas>
          <div className="wrap hero-in">
            <SplitHeading data-split="" data-gold="the easy part" text="We think compliance should be the easy part" />
            <ul className="facts">
              <li className="fade" style={{ transitionDelay: '.7s' }}>
                <b>NRS</b>
                <span>Accredited System Integrator</span>
              </li>
              <li className="fade" style={{ transitionDelay: '.8s' }}>
                <b>ISO 27001</b>
                <span>Certified, VAPT tested</span>
              </li>
              <li className="fade" style={{ transitionDelay: '.9s' }}>
                <b>3 offices</b>
                <span>Lagos, London, Dublin</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Intro: big statement left, body right */}
        <section className="sec wrap intro">
          <div className="intro-grid">
            <p className="intro-lead rv">
              We build intelligent compliance infrastructure for businesses across Africa, combining regulatory
              technology, e-invoicing, financial automation and data intelligence.
            </p>
            <div className="intro-body">
              <p className="rv">
                We turn complex data into insight, so you can strengthen compliance, catch risks early and decide
                faster.
              </p>
              <p className="rv" data-d="1">
                West Africa is where we proved our capabilities, starting in Nigeria as an accredited System Integrator
                for the NRS. Today we bring that expertise to the wider African market.
              </p>
              <p className="rv" data-d="2">
                Accredited by the Nigeria Revenue Service as a System Integrator, delivering against a live national
                e-invoicing mandate.
              </p>
            </div>
          </div>
        </section>

        {/* Mission: full-width photo with heading overlaid */}
        <section className="wrap">
          <div className="mission-card rv">
            {' '}
            <img src="/assets/mission.jpg" alt="" data-parallax="" />{' '}
            <div className="mission-in">
              <p className="eyebrow">Our mission</p>
              <h2>
                Compliance your business does <span className="gold-t gold-run">automatically</span>, not something it
                survives
              </h2>
              <p>
                We want regulatory compliance to be a built-in part of how you operate, rather than a burden you react
                to every time a deadline or an audit notice arrives.
              </p>
            </div>
          </div>
        </section>

        {/* Philosophy + Vision: paired cards with small visuals */}
        <section className="sec wrap">
          <div className="pv2">
            <article className="pvc pvc-light rv">
              <svg className="pvc-art" viewBox="0 0 320 170" aria-hidden="true">
                <g className="pv-lines">
                  <path d="M106 40 C130 40 135 85 160 85" />
                  <path d="M106 85 H160" />
                  <path d="M106 130 C130 130 135 85 160 85" />
                  <path d="M160 85 H254" />
                </g>
                <g className="pv-nodes">
                  <rect x="14" y="24" width="92" height="32" rx="16" />
                  <rect x="14" y="69" width="92" height="32" rx="16" />
                  <rect x="14" y="114" width="92" height="32" rx="16" />
                </g>
                <g className="pv-lbl">
                  <text x="60" y="44">
                    Technology
                  </text>
                  <text x="60" y="89">
                    Systems
                  </text>
                  <text x="60" y="134">
                    Data
                  </text>
                </g>
                <circle className="pv-pulse" r="4">
                  <animateMotion dur="2.4s" repeatCount="indefinite" path="M106 40 C130 40 135 85 160 85 H250" />
                </circle>
                <circle className="pv-pulse" r="4">
                  <animateMotion dur="2.4s" begin=".8s" repeatCount="indefinite" path="M106 85 H250" />
                </circle>
                <circle className="pv-pulse" r="4">
                  <animateMotion
                    dur="2.4s"
                    begin="1.6s"
                    repeatCount="indefinite"
                    path="M106 130 C130 130 135 85 160 85 H250"
                  />
                </circle>
                <g className="pv-end">
                  <circle cx="280" cy="85" r="26" />
                  <path d="M269 85l7 7 15-15" />
                </g>
              </svg>
              <p className="eyebrow">Our philosophy</p>
              <h2>How we think about compliance</h2>
              <p className="pvc-p">
                Compliance should do more than satisfy a regulator. Done properly it gives you the visibility and
                control to see risks early, spot opportunities and decide well. Connecting technology, systems and data
                turns it into an advantage rather than a cost.
              </p>
            </article>
            <article className="pvc pvc-dark rv" data-d="1">
              <svg className="pvc-art" viewBox="0 0 320 170" aria-hidden="true">
                <defs>
                  <linearGradient id="pvA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#A9D0F7" stopOpacity=".28" />
                    <stop offset="1" stopColor="#A9D0F7" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="pvF" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#fff" stopOpacity="0" />
                    <stop offset=".15" stopColor="#fff" />
                  </linearGradient>
                  <mask id="pvM">
                    <rect width="320" height="170" fill="url(#pvF)" />
                  </mask>
                </defs>
                <g mask="url(#pvM)">
                  <g className="pv-grid">
                    <path d="M0 60H300M0 105H300M0 150H300" />
                  </g>
                  <path
                    className="pv-area"
                    d="M0 150 C40 146 60 140 90 134 S140 116 170 106 S230 76 262 62 S290 50 300 46 V170 H0Z"
                    fill="url(#pvA)"
                  />
                  <path
                    className="pv-line"
                    d="M0 150 C40 146 60 140 90 134 S140 116 170 106 S230 76 262 62 S290 50 300 46"
                  />
                </g>
                <circle className="pv-ring" cx="300" cy="46" r="5" />
                <circle className="pv-dot" cx="300" cy="46" r="5" />
                <g className="pv-tag">
                  <rect x="226" y="0" width="80" height="24" rx="12" />
                  <text x="266" y="16">
                    Real-time
                  </text>
                </g>
              </svg>
              <p className="eyebrow">Our vision</p>
              <h2>Where we are headed</h2>
              <p className="pvc-p">
                Compliance should grow with you, not cap how fast you can move. As more African regulators move to
                real-time oversight, we want the organizations we work with already ready for it.
              </p>
            </article>
          </div>
        </section>

        {/* Expertise: photo left, numbered list right */}
        <section className="sec exp">
          <div className="wrap exp-grid">
            <figure className="exp-photo rv">
              <img
                src="/assets/expertise.jpg"
                alt="A finance professional reviewing invoices with a calculator"
                data-parallax=""
              />{' '}
            </figure>
            <div>
              <p className="eyebrow rv">Our expertise</p>
              <h2 className="rv">What we are good at</h2>
              <p className="lede rv" data-d="1">
                We build enterprise-grade systems that fit into the way you already work, instead of asking you to start
                over. That means:
              </p>
              <ol className="exp-list">
                <li className="rv">
                  <span>1</span>An e-invoicing platform you can rely on, accredited for Nigeria's national e-invoicing
                  system
                </li>
                <li className="rv">
                  <span>2</span>Tax compliance software your finance team can trust for VAT, withholding tax and
                  corporate income tax
                </li>
                <li className="rv">
                  <span>3</span>Automated tax calculations and filing, so the arithmetic stops being someone's weekend
                </li>
                <li className="rv">
                  <span>4</span>Financial operations automation, including payroll and invoicing
                </li>
                <li className="rv">
                  <span>5</span>Secure digital reporting built to survive an audit, not just to pass one
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Regulatory focus: centred icon row */}
        <section className="sec wrap reg">
          <div className="center-head">
            <p className="eyebrow rv">Regulatory focus</p>
            <h2 className="rv">
              Built for the realities of doing business <span className="gold-t gold-run">across Africa</span>
            </h2>
            <p className="lede rv" data-d="1">
              Requirements across Africa keep tightening: more digital reporting, more transaction transparency,
              stronger financial controls. Keeping up takes more than software. It takes connected systems, reliable
              data and intelligence you can act on.
            </p>
          </div>
          <div className="values">
            <div className="val rv">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M7 7h10v10H7z M3 12h4 M17 12h4 M12 3v4 M12 17v4" />
                </svg>
              </span>
              <h3>Regulatory integration</h3>
              <p>Connecting business systems to regulatory platforms and reporting frameworks.</p>
            </div>
            <div className="val rv" data-d="1">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 13l2 2 4-4" />
                </svg>
              </span>
              <h3>E-invoicing automation</h3>
              <p>Validating, processing and transmitting invoices in line with regulatory requirements.</p>
            </div>
            <div className="val rv" data-d="2">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M3 20h18 M6 16v-5 M11 16V7 M16 16v-8 M20 4l-5 4-4-3-6 5" />
                </svg>
              </span>
              <h3>Data intelligence</h3>
              <p>Turning financial and transactional data into actionable insights for better decisions.</p>
            </div>
            <div className="val rv">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M4 12a8 8 0 0 1 14-5.3 M20 12a8 8 0 0 1-14 5.3 M18 3v4h-4 M6 21v-4h4" />
                </svg>
              </span>
              <h3>Financial automation</h3>
              <p>Streamlining processes, reconciliation and reporting while reducing manual work.</p>
            </div>
            <div className="val rv" data-d="1">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4" />
                </svg>
              </span>
              <h3>Audit readiness</h3>
              <p>Maintaining accurate, traceable records and reliable compliance evidence.</p>
            </div>
            <div className="val rv" data-d="2">
              <span className="vi">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3 2.5 20h19z M12 10v4 M12 17h.01" />
                </svg>
              </span>
              <h3>Risk intelligence</h3>
              <p>
                Identifying discrepancies, potential exposure and compliance gaps before they become bigger problems.
              </p>
            </div>
          </div>
          <div className="reg-proof rv">
            <p>
              Our experience is proven in Nigeria, where we are an accredited System Integrator for the Nigeria Revenue
              Service, connecting businesses to the national e-invoicing platform. Working inside a live mandate shaped
              what we know about keeping businesses prepared.
            </p>{' '}
            <strong>
              Built for African regulatory realities. Powered by technology, connected data and intelligence that moves
              businesses forward.
            </strong>{' '}
          </div>
        </section>

        {/* Who we serve: hover list with changing image */}
        <section className="sec serve-sec">
          <div className="wrap">
            <div className="split-head">
              <div>
                <p className="eyebrow rv">Who we serve</p>
                <h2 className="rv">Compliance solutions for every part of Africa's business ecosystem</h2>
              </div>
              <p className="lede rv" data-d="1">
                From startups to multinationals, financial institutions and government agencies, we give organizations
                the compliance infrastructure and intelligence to operate with confidence.
              </p>
            </div>
            <div className="serve">
              <ol className="serve-list" id="serve-list">
                <li className="on" data-img="/assets/serve/startups.jpg">
                  <button type="button">
                    <span className="sn">01</span>
                    <span className="st">Startups and growing businesses</span>
                  </button>
                  <div className="sd">
                    <p>
                      Build on the right foundations. Navigate regulatory requirements, establish compliant processes
                      and access the technology and intelligence needed to scale.
                    </p>
                  </div>
                </li>
                <li data-img="/assets/serve/enterprises.jpg">
                  <button type="button">
                    <span className="sn">02</span>
                    <span className="st">Enterprises and multinationals</span>
                  </button>
                  <div className="sd">
                    <p>
                      Operate across jurisdictions with one compliance standard, connected to the systems you already
                      run.
                    </p>
                  </div>
                </li>
                <li data-img="/assets/serve/investors.jpg">
                  <button type="button">
                    <span className="sn">03</span>
                    <span className="st">Investors and financial institutions</span>
                  </button>
                  <div className="sd">
                    <p>See the compliance risk across a portfolio before diligence surfaces it for you.</p>
                  </div>
                </li>
                <li data-img="/assets/serve/government.jpg">
                  <button type="button">
                    <span className="sn">04</span>
                    <span className="st">Government and public institutions</span>
                  </button>
                  <div className="sd">
                    <p>Transparent, traceable records that stand up to oversight without manual assembly.</p>
                  </div>
                </li>
                <li data-img="/assets/serve/partners.jpg">
                  <button type="button">
                    <span className="sn">05</span>
                    <span className="st">Development and ecosystem partners</span>
                  </button>
                  <div className="sd">
                    <p>Support the organizations you back with compliance infrastructure that scales as they do.</p>
                  </div>
                </li>
              </ol>
              <figure className="serve-img rv" id="serve-img">
                <img src="/assets/serve/startups.jpg" alt="" />
              </figure>
            </div>
          </div>
        </section>

        {/* How we work: dark section, glass tiles */}
        <section className="sec dark">
          <div className="wrap">
            <div className="center-head">
              <h2 className="rv">Our approach</h2>
            </div>
            <div className="tiles">
              <article className="tile rv">
                <span className="tn">01</span>
                <h3>We watch the rules so you do not have to.</h3>
                <p>
                  We track the standards in every market we serve and build them into the product, so rules change in
                  the software before they land on your team.
                </p>
              </article>
              <article className="tile rv" data-d="1">
                <span className="tn">02</span>
                <h3>Automation first.</h3>
                <p>
                  Manual spreadsheets are where compliance quietly goes wrong. We automate the calculations, the
                  validation and the filing, so human error has fewer places to enter.
                </p>
              </article>
              <article className="tile rv" data-d="2">
                <span className="tn">03</span>
                <h3>Security you can hand to your auditor.</h3>
                <p>
                  Secure architecture that protects sensitive financial data with controlled access and full
                  traceability, certified to ISO 27001 and tested through VAPT.
                </p>
              </article>
              <article className="tile rv" data-d="3">
                <span className="tn">04</span>
                <h3>We stay after go-live.</h3>
                <p>
                  We work alongside your finance and compliance teams, with training and direct support, because a
                  system nobody is confident using is not really implemented.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="sec wrap" id="team">
          <p className="eyebrow rv">Our team</p>
          <h2 className="rv">The architects of trust</h2>
          <div className="tm-grid">
            <div className="tm" data-p="lucky" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/lucky.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Lucky Johnson</b>
                    <small>Founder &amp; CEO</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Founder &amp; CEO</span>
                    <b>Lucky Johnson</b>
                    <span className="tb-focus">
                      Vision, regulatory alignment, enterprise credibility and strategic execution.
                    </span>
                    <span className="tb-more" data-p="lucky">
                      Read full bio{' '}
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="tm" data-p="tolu" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/tolu.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Tolu Animashaun</b>
                    <small>Chief Operating Officer</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Chief Operating Officer</span>
                    <b>Tolu Animashaun</b>
                    <span className="tb-focus">Operational excellence and execution discipline.</span>
                    <span className="tb-more" data-p="tolu">
                      Read full bio{' '}
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="tm" data-p="bob" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/bob.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Bob Nzelu</b>
                    <small>Technology &amp; Commercial Partner, E-invoicing</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Technology &amp; Commercial Partner, E-invoicing</span>
                    <b>Bob Nzelu</b>
                    <span className="tb-focus">Platform architecture, security and scalability.</span>
                    <span className="tb-more" data-p="bob">
                      Read full bio{' '}
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="tm" data-p="pero" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/pero.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Pero Ositelu</b>
                    <small>Commercial &amp; Go-to-Market Leader</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Commercial &amp; Go-to-Market Leader</span>
                    <b>Pero Ositelu</b>
                    <span className="tb-focus">
                      Enterprise revenue growth, strategic accounts and long-term partnerships.
                    </span>
                    <span className="tb-more" data-p="pero">
                      Read full bio{' '}
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="tm" data-p="muhammad" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/muhammad.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Muhammad Babur</b>
                    <small>Senior Frontend &amp; Mobile Engineer</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Senior Frontend &amp; Mobile Engineer</span>
                    <b>Muhammad Babur</b>
                    <span className="tb-focus">
                      Frontend architecture, mobile platforms and performance-driven user experience.
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="tm" data-p="touba" tabIndex={0} role="button" aria-label="Flip card">
              <div className="tm-in">
                <div className="tm-front">
                  <span className="tm-photo">
                    <img src="/assets/team/touba.jpg" alt="" loading="lazy" data-remove-on-error="" />
                  </span>{' '}
                  <span className="tm-plus" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="tm-cap">
                    <b>Touba Ijaz</b>
                    <small>Senior NetSuite &amp; ERP Specialist</small>
                  </span>
                </div>
                <div className="tm-back">
                  <span className="tb">
                    <span className="tb-role">Senior NetSuite &amp; ERP Specialist</span>
                    <b>Touba Ijaz</b>
                    <span className="tb-focus">
                      NetSuite architecture, ERP customization and enterprise integrations.
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ext rv">
            <div>
              <p className="eyebrow">Extended team</p>
              <h3>Specialists driving execution</h3>
              <p>Domain experts who deliver precision across engineering, integration and commercial growth.</p>
            </div>
            <ul className="ext-list">
              <li>Growth and revenue engineering</li>
              <li>Client success</li>
              <li>Compliance and regulatory advisory</li>
              <li>Brand and market authority</li>
            </ul>
          </div>
        </section>

        <template
          id="bio-lucky"
          dangerouslySetInnerHTML={{
            __html:
              '<div class="tp-head"><div><h3>Lucky Johnson</h3><p class="role">Founder &amp; CEO</p></div><p class="focus">Vision, regulatory alignment, enterprise credibility and strategic execution.</p></div><ul class="creds"><li>VP, Product Management</li><li>Global financial data and analytics leader</li><li>Recognised African technology and compliance thought leader</li></ul><div class="tp-body">\n            <p class="bio">Lucky leads Pronalytics with over 12 years of global experience across financial technology, financial data architecture and regulatory transformation. Having held senior roles at the Central Bank of Ireland, Meta, Deloitte and Northern Trust, he has led large-scale transformation across fund accounting, data governance and enterprise compliance platforms spanning multiple jurisdictions. As Founder, he is driving the development of intelligent financial and compliance infrastructure for Africa, connecting fragmented data, regulatory systems and business intelligence to transform how organisations manage compliance and make financial decisions.</p>\n            <p class="bio-label">Focus areas</p>\n            <ul class="bio-list"><li>Financial and regulatory infrastructure strategy</li><li>Enterprise partnerships and cross-border governance engagement</li><li>Financial data intelligence and technology innovation</li><li>Long-term platform vision, capital alignment and scalable execution</li></ul>\n          </div>',
          }}
        />
        <template
          id="bio-tolu"
          dangerouslySetInnerHTML={{
            __html:
              '<div class="tp-head"><div><h3>Tolu Animashaun</h3><p class="role">Chief Operating Officer</p></div><p class="focus">Operational excellence and execution discipline.</p></div><p class="bg">Former VP of Operations at Autheo, COO at Crown Interactive.</p><div class="tp-body">\n          <p class="bio">Tolu is an operations leader with over 8 years driving digital transformation across enterprise and SaaS environments, building execution frameworks that measurably improved delivery performance.</p>\n          <p class="bio-label">Impact highlights</p>\n          <ul class="bio-list"><li>40% improvement in on-time delivery</li><li>50% reduction in manual workflows through automation</li><li>Scaled cross-functional teams across product, IT, and delivery</li></ul>\n        </div>',
          }}
        />
        <template
          id="bio-bob"
          dangerouslySetInnerHTML={{
            __html:
              '<div class="tp-head"><div><h3>Bob Nzelu</h3><p class="role">Technology &amp; Commercial Partner, E-invoicing</p></div><p class="focus">Platform architecture, security and scalability.</p></div><p class="bg">Co-founder of Vendly Inc., enterprise technology at Blueprint.</p><div class="tp-body">\n          <p class="bio">Bob is an enterprise technologist with over 10 years of building and scaling mission-critical systems, with deep expertise in AI-enabled systems, B2B platforms, and secure, high-availability architecture.</p>\n          <p class="bio-label">Core strengths</p>\n          <ul class="bio-list"><li>Enterprise-grade system design</li><li>AI-driven reconciliation and data platforms</li><li>Secure, scalable infrastructure built for regulatory scrutiny</li></ul>\n        </div>',
          }}
        />
        <template
          id="bio-pero"
          dangerouslySetInnerHTML={{
            __html:
              '<div class="tp-head"><div><h3>Pero Ositelu</h3><p class="role">Commercial &amp; Go-to-Market Leader</p></div><p class="focus">Enterprise revenue growth, strategic accounts and long-term partnerships.</p></div><div class="tp-body">\n          <p class="bio">Pero brings over 10 years of international commercial experience across financial services, investment data and business development, working with institutional investors, asset managers, private equity firms and multinational organisations across the UK, US and Europe. At Pronalytics, she drives commercial growth, enterprise relationships, government engagement and strategic partnerships, with a focus on digital innovation, technology adoption and economic development across African markets. She also leads marketing, PR and brand positioning.</p>\n          <p class="bio-label">Expertise</p>\n          <ul class="bio-list"><li>Institutional and enterprise relationship development</li><li>Government relations and strategic partnerships</li><li>Commercial growth and international market expansion</li><li>Digital innovation, marketing and PR</li></ul>\n        </div>',
          }}
        />

        <dialog className="bio-modal" id="bio-modal" aria-label="Team member profile">
          {' '}
          <button className="bm-x" type="button" id="bm-x" aria-label="Close">
            <svg viewBox="0 0 24 24">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>{' '}
          <div className="bm-photo" id="bm-photo"></div>
          <div className="bm-body" id="bm-body"></div>
        </dialog>

        {/* Why organisations choose us: bento grid */}
        <section className="sec why">
          <div className="wrap">
            <h2 className="rv" style={{ textAlign: 'center', marginInline: 'auto', maxWidth: '16ch' }}>
              Why organizations choose us
            </h2>
            <ul className="why-bento">
              <li className="wb wb-wide rv">
                <span className="vi">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9 M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" />
                  </svg>
                </span>
                Built around African regulatory environments, with the expertise to navigate diverse compliance
                frameworks across markets
              </li>
              <li className="wb rv" data-d="1">
                <span className="vi">
                  <svg viewBox="0 0 24 24">
                    <path d="M3 20h18 M6 16v-5 M11 16V7 M16 16v-8" />
                  </svg>
                </span>
                Combines compliance infrastructure, e-invoicing and data intelligence to give businesses greater control
                and visibility
              </li>
              <li className="wb rv" data-d="2">
                <span className="vi">
                  <svg viewBox="0 0 24 24">
                    <path d="M9 7H5v10h4 M15 7h4v10h-4 M8 12h8" />
                  </svg>
                </span>
                Designed to work with the finance systems you already run
              </li>
              <li className="wb wb-wide rv">
                <span className="vi">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01 M12 7h4 M12 17h4" />
                  </svg>
                </span>
                Deployment that fits your constraints, including fully on-premises
              </li>
              <li className="wb rv" data-d="1">
                <span className="vi">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 5h12v9H9l-4 3v-3H4z M16 9h4v8h-1v3l-4-3h-4v-3" />
                  </svg>
                </span>
                Real support, onboarding and training from people you can reach
              </li>
            </ul>
            <div className="close-ctas why-ctas rv">
              {' '}
              <a className="pill pill-ink" href="/contact#message">
                Request a Demo{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
              <a className="pill pill-line" href="/">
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
