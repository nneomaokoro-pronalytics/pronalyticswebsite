import type { Metadata } from 'next'
import { Logo } from '@/components/icons'
import FormGuard from '@/components/forms/FormGuard'
import { TURNOVERS } from '@/cms/forms/options'
import { LandingFx, LeadForm, LeadFormError, LeadFormSubmit, TurnoverSelect } from './fx'
import './landing.css'
import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'NRS E-Invoicing Compliance | Pronalytics',
  description: 'We connect your system to NRS, so every invoice is approved automatically.',
}

const CAL = 'https://cal.com/pronalytics'

function Arrow() {
  return (
    <span className="lp-ar" aria-hidden="true">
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
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  )
}

function Check() {
  return (
    <span className="lp-chk" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12l5 5L20 7" />
      </svg>
    </span>
  )
}

/** The medium-taxpayer deadline: a slim strip across the top of the hero, so it is in the first view. */
function Deadline() {
  const text = (
    <>
      <span className="lp-tdot" aria-hidden="true" />
      <strong>Medium taxpayers (₦1 billion to ₦5 billion turnover):</strong> NRS enforcement runs from January to March
      2027. The time to connect is now.
    </>
  )
  // On phones the line runs as a ticker; the second copy only exists to make the loop seamless.
  return (
    <div className="lp-alert">
      <p className="lp-wrap">
        <span className="lp-dot" aria-hidden="true" />
        <span className="lp-tick">
          <span className="lp-tick-a">{text}</span>
          <span className="lp-tick-b" aria-hidden="true">
            {text}
          </span>
        </span>
      </p>
    </div>
  )
}

const PHASES = [
  {
    group: 'Large',
    turnover: 'Above ₦5 billion',
    when: 'November 2025',
    status: 'Live since November 2025. The compliance deadline was 31 July 2026, so penalties apply now.',
  },
  {
    group: 'Medium',
    turnover: '₦1 billion to ₦5 billion',
    when: '1 July 2026',
    status: 'Live since 1 July 2026. Enforcement runs January to March 2027.',
    now: true,
  },
  {
    group: 'Emerging',
    turnover: 'Below ₦1 billion',
    when: 'Next in line',
    status: "Next in line after medium taxpayers. NRS announces each phase's dates.",
  },
]

const STEPS = [
  {
    title: 'Compliance status check',
    body: 'We look at how you raise invoices today and which system you use, then tell you exactly what is needed.',
  },
  {
    title: 'We connect and test',
    body: 'We link your system to the NRS MBS platform and test real invoices before anything goes live.',
  },
  {
    title: 'You go live',
    body: 'Each invoice is checked by NRS and gets its IRN, your proof of compliance. We stay on to support you.',
  },
]

const FAQ = [
  {
    q: 'What is e-invoicing, in plain words?',
    a: 'Each invoice you issue is sent to NRS electronically when you create it. NRS checks it and gives it a unique number, the IRN, which shows the invoice is compliant.',
  },
  {
    q: 'Why do I need a System Integrator?',
    a: 'Invoices must reach NRS through an accredited provider. As an NRS-accredited System Integrator, we connect your system to MBS so your invoices flow through correctly.',
  },
  {
    q: 'Do I have to change my accounting software?',
    a: 'No. We connect the system you already use, so your team keeps its usual way of working.',
  },
  {
    q: 'Not sure if this applies to you?',
    a: 'Choose "Not sure" in the form. We will confirm your group and your deadline when we check your status.',
  },
]

export default function NrsLanding() {
  return (
    <div className="lp">
      <LandingFx />

      <header className="lp-head">
        <div className="lp-wrap lp-head-in">
          <div className="lp-brand">
            <a className="px-logo" href="/" aria-label="Pronalytics home">
              <Logo />
            </a>
            <span className="lp-badge">
              <span className="lp-shield" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2.8 4.8 5.6v5.9c0 4.4 3 8.2 7.2 9.7 4.2-1.5 7.2-5.3 7.2-9.7V5.6z" />
                  <path d="m8.8 12 2.3 2.3 4.3-4.6" />
                </svg>
              </span>
              <span className="lp-badge-t">
                <b>NRS-accredited</b> System Integrator
              </span>
            </span>
          </div>
          <div className="lp-head-ctas">
            <a className="lp-btn lp-btn-line lp-btn-sm" href={CAL}>
              Talk to our team
            </a>
            <a className="lp-btn lp-btn-ink lp-btn-sm" href="#form">
              Check my compliance status
              <Arrow />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero: promise and proof on the left, the form on the right */}
        <section className="lp-hero">
          <Deadline />
          <div className="lp-hero-bg" aria-hidden="true">
            <span className="lp-orb o1" />
            <span className="lp-orb o2" />
            <span className="lp-grid" />
          </div>
          <div className="lp-wrap lp-hero-in">
            <div className="lp-hero-copy">
              <h1>
                NRS e-invoicing compliance, <span className="gold-t">done for you</span>
              </h1>
              <p className="lp-sub">We connect your system to NRS, so every invoice is approved automatically.</p>
              <ul className="lp-ticks">
                <li>
                  <Check />
                  NRS-accredited
                </li>
                <li>
                  <Check />
                  Works with your current system
                </li>
                <li>
                  <Check />
                  We do the setup for you
                </li>
              </ul>
            </div>

            <LeadForm
              sent={
                <div className="lp-form-sent" role="status">
                  <h2>Thank you.</h2>
                  <p>Our team will be in touch shortly to talk through your compliance status.</p>
                </div>
              }
            >
              <h2>Check your compliance status</h2>
              <div className="lp-fields">
                <label>
                  <span>Full name</span>
                  <input type="text" name="name" autoComplete="name" maxLength={200} required />
                </label>
                <label>
                  <span>Work email</span>
                  <input type="email" name="email" autoComplete="email" maxLength={200} required />
                </label>
                <label>
                  <span>Phone (WhatsApp)</span>
                  <input type="tel" name="phone" autoComplete="tel" maxLength={200} />
                </label>
                <div className="lp-field">
                  <span id="turnover-label">Annual turnover</span>
                  <TurnoverSelect
                    labelledBy="turnover-label"
                    options={[...TURNOVERS]}
                    placeholder="Choose one"
                  />
                </div>
                <FormGuard />
                <LeadFormError />
                <LeadFormSubmit>
                  Check my compliance status
                  <Arrow />
                </LeadFormSubmit>
              </div>
              <p className="lp-form-note">
                No cost and no obligation. Rather speak to someone? <a href={CAL}>Talk to our team</a>
              </p>
            </LeadForm>
          </div>
        </section>

        {/* The deadline that matters right now */}

        {/* Turnover decides the deadline: the phases on one track */}
        <section className="lp-sec lp-wrap">
          <div className="lp-split" data-rv>
            <h2>Your turnover decides your deadline</h2>
            <p className="lp-lede">
              NRS is bringing businesses onto e-invoicing in phases, starting with the largest. Find your group below.
            </p>
          </div>
          <div className="lp-phases" data-rv>
            <ol>
              {PHASES.map((p, i) => (
                <li key={p.group} className={p.now ? 'is-now' : undefined} style={{ ['--i' as string]: i }}>
                  <span className="lp-seg" aria-hidden="true">
                    <i />
                  </span>
                  <small className="lp-when">{p.when}</small>
                  <div className="lp-phase">
                    <dl>
                      <dt>Taxpayer group</dt>
                      <dd className="lp-group">{p.group}</dd>
                      <dt>Annual turnover</dt>
                      <dd className="lp-turn">{p.turnover}</dd>
                      <dt>Where things stand</dt>
                      <dd className="lp-stand">{p.status}</dd>
                    </dl>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What it costs: the penalty builds up, term by term */}
        <section className="lp-pen">
          <div className="lp-pen-bg" aria-hidden="true" />
          <div className="lp-wrap">
            <div className="lp-split" data-rv>
              <h2>Every invoice outside the system carries a penalty</h2>
              <p className="lp-lede">
                Section 104 of the Nigeria Tax Administration Act 2025 sets the cost of each taxable sale not processed
                through the NRS system. It adds up with every invoice.
              </p>
            </div>
            <div className="lp-eq" data-rv>
              <div className="lp-term">
                <p className="lp-big">
                  <span data-count="200000" data-prefix="₦">
                    ₦200,000
                  </span>
                </p>
                <p>Administrative penalty for each failure</p>
              </div>
              <div className="lp-term">
                <p className="lp-big">
                  +{' '}
                  <span data-count="100" data-suffix="%">
                    100%
                  </span>
                </p>
                <p>Of the tax due on that sale, on top of the penalty</p>
              </div>
              <div className="lp-term">
                <p className="lp-big">+ Interest</p>
                <p>At the Central Bank of Nigeria&apos;s Monetary Policy Rate, per year</p>
              </div>
            </div>
            <div className="lp-ctas" data-rv>
              <a className="lp-btn lp-btn-white" href="#form">
                Check my compliance status
                <Arrow />
              </a>
              <a className="lp-btn lp-btn-glass" href={CAL}>
                Talk to our team
              </a>
            </div>
          </div>
        </section>

        {/* Three steps, each with a glimpse of what happens */}
        <section className="lp-sec lp-wrap">
          <div className="lp-split" data-rv>
            <h2>Three steps take you from today to compliant</h2>
            <p className="lp-lede">
              You do not need to learn a new system. We do the technical work and keep you informed at each step.
            </p>
          </div>
          <ol className="lp-steps" data-rv>
            {STEPS.map((s, i) => (
              <li key={s.title} style={{ ['--i' as string]: i }}>
                <div className={`lp-vis v${i + 1}`} aria-hidden="true">
                  {i === 0 && (
                    <div className="v-scan">
                      {[0, 1, 2, 3].map((n) => (
                        <span key={n} style={{ ['--n' as string]: n }}>
                          <i />
                          <b />
                        </span>
                      ))}
                    </div>
                  )}
                  {i === 1 && (
                    <div className="v-link">
                      <span className="v-end">
                        <svg viewBox="0 0 24 24">
                          <path d="M4 5h16v10H4z M9 19h6 M12 15v4" />
                        </svg>
                      </span>
                      <span className="v-wire">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="v-end v-nrs">NRS</span>
                    </div>
                  )}
                  {i === 2 && (
                    <div className="v-irn">
                      <span className="v-qr">
                        {Array.from({ length: 25 }, (_, k) => (
                          <i
                            key={k}
                            className={
                              [0, 1, 3, 5, 6, 8, 11, 13, 16, 18, 19, 21, 23, 24].includes(k) ? 'on' : undefined
                            }
                          />
                        ))}
                      </span>
                      <span className="v-lines">
                        <b>IRN</b>
                        <i />
                        <i />
                      </span>
                      <span className="v-stamp">
                        <svg viewBox="0 0 24 24">
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                      </span>
                    </div>
                  )}
                </div>
                <span className="lp-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Quick answers */}
        <section className="lp-faq">
          <div className="lp-wrap lp-faq-in">
            <h2 data-rv>Quick answers before you start</h2>
            <div className="lp-acc" data-rv>
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>
                    {f.q}
                    <span className="lp-plus" aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Close */}
        <section className="lp-wrap lp-close-wrap">
          <div className="lp-close" data-rv>
            <div className="lp-close-bg" aria-hidden="true">
              <div className="lp-cgrid" />
              <div className="lp-cfloor" />
            </div>
            <h2>Stop the penalty risk on your next invoice</h2>
            <p>
              Fill in the short form to check your compliance status, or speak with our team about your plan to go live
              with NRS <span className="lp-nb">e-invoicing</span>.
            </p>
            <div className="lp-ctas">
              <a className="lp-btn lp-btn-white" href="#form">
                Check my compliance status
                <Arrow />
              </a>
              <a className="lp-btn lp-btn-glass lp-close-alt" href={CAL}>
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap lp-foot-in">
          <a className="px-logo" href="/" aria-label="Pronalytics home">
            <Logo />
          </a>
          <p>
            © 2026 Pronalytics Limited · <a href="https://pronalytics.ng">pronalytics.ng</a>
          </p>
          <nav aria-label="Legal">
            <a href="#">Privacy policy</a>
            <a href="#">Acceptable use policy</a>
            <a href="#">Terms of service</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
