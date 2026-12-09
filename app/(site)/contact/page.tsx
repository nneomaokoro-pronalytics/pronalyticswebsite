import type { Metadata } from 'next'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'Contact Pronalytics | Book a Compliance Strategy Session' },
  description:
    'Contact Pronalytics to book a compliance strategy session. Offices in Lagos, London and Dublin, with WhatsApp support and 24-hour emergency audit cover.',
  keywords: [
    'compliance strategy session',
    'contact Pronalytics',
    'compliance consultation',
    'e-invoicing support Nigeria',
    'tax compliance help',
    'Lagos compliance firm',
  ],
  alternates: { canonical: '/contact' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'Contact Pronalytics | Book a Compliance Strategy Session',
    description:
      'Contact Pronalytics to book a compliance strategy session. Offices in Lagos, London and Dublin, with WhatsApp support and 24-hour emergency audit cover.',
    url: '/contact',
  },
}

export default function ContactPage() {
  return (
    <>
      <main>
        <section className="wrap hero">
          <div className="hero-grid">
            <div>
              <h1>
                Book a compliance <em className="gold-t">strategy session</em>
              </h1>
              <p className="lede">
                Talk to the team that implements compliance for a living. We will look at where you stand today, tell
                you plainly what the rules require of you, and show you what it takes to close the gap.
              </p>{' '}
              <a className="btn btn-pill" href="#message">
                Request Enterprise Demo{' '}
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
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>{' '}
            </div>
            <figure className="hero-photo">
              <div className="bubble">
                <img
                  src="/assets/hero-man-desk.jpg"
                  alt="A Pronalytics compliance specialist working on a laptop at his desk"
                  width="1800"
                  height="1524"
                />
              </div>
            </figure>
          </div>
          <div className="covers-wrap">
            <p className="kicker">What the session covers</p>
            <ol className="covers">
              <li>
                <span>01</span>Platform walkthrough
              </li>
              <li>
                <span>02</span>Compliance readiness gap analysis
              </li>
              <li>
                <span>03</span>ERP integration assessment
              </li>
              <li>
                <span>04</span>Implementation roadmap
              </li>
              <li>
                <span>05</span>Cost and timeline clarity
              </li>
            </ol>
          </div>
        </section>

        {/* 1. What you get */}
        <section className="wrap sec get" style={{ paddingTop: 'clamp(56px,6vw,88px)' }}>
          {' '}
          <span className="kicker">What you get</span>{' '}
          <h2>
            A working session, <em className="gold-t gold-run">not a sales call</em>
          </h2>
          <p className="lede">
            You will spend the time with a compliance specialist who knows the regime you operate under, not a
            representative reading from a deck. Bring your current setup and your deadline. You will leave knowing where
            you actually stand.
          </p>
          <div className="get-cols">
            <div>
              <b>01</b>
              <p>Structured around your systems and your obligations</p>
            </div>
            <div>
              <b>02</b>
              <p>Suitable for multi-year enterprise engagements</p>
            </div>
            <div>
              <b>03</b>
              <p>Secure and aligned with the Nigeria Data Protection Act 2023</p>
            </div>
          </div>
        </section>

        {/* 2. Message */}
        <section className="wrap" id="message" style={{ paddingBottom: 'var(--sec)' }}>
          <div className="msg">
            <aside className="msg-side">
              {' '}
              <span className="kicker">Message</span> <h2>Send us a message</h2>
              <p className="lede">
                Tell us what you are dealing with. Our compliance and technology specialists respond within 24 hours.
              </p>
              <nav className="direct" aria-label="Direct contact">
                {' '}
                <a href="mailto:info@pronalytics.ng">
                  <small>Email</small>info@pronalytics.ng
                </a>{' '}
                <a href="tel:+2347074141270">
                  <small>Phone</small>+234 707 414 1270
                </a>{' '}
                <a href="mailto:partners@pronalytics.ng">
                  <small>Partnerships</small>partners@pronalytics.ng
                </a>{' '}
              </nav>
            </aside>
            <div className="msg-main">
              <form id="contact-form" noValidate>
                <p className="form-title">Tell us about your business</p>
                <div className="fields">
                  {' '}
                  <label className="field">
                    <span>First name</span>
                    <input name="first_name" autoComplete="given-name" required />
                  </label>{' '}
                  <label className="field">
                    <span>Last name</span>
                    <input name="last_name" autoComplete="family-name" required />
                  </label>{' '}
                  <label className="field">
                    <span>Email address</span>
                    <input name="email" type="email" autoComplete="email" required />
                  </label>{' '}
                  <label className="field">
                    <span>Phone number</span>
                    <input name="phone" type="tel" autoComplete="tel" />
                  </label>{' '}
                  <label className="field">
                    <span>Company name</span>
                    <input name="company" autoComplete="organization" />
                  </label>{' '}
                  <label className="field">
                    <span>Inquiry type</span>
                    <span className="select">
                      <select name="inquiry_type" required defaultValue="">
                        <option value="" disabled>
                          Select one
                        </option>
                        <option>Compliance readiness</option>
                        <option>E-invoicing</option>
                        <option>Tax compliance</option>
                        <option>AML and KYC</option>
                        <option>Audit support</option>
                        <option>Training</option>
                        <option>Technical partnership</option>
                        <option>Something else</option>
                      </select>
                    </span>
                  </label>{' '}
                  <label className="field field-full">
                    <span>Subject</span>
                    <input name="subject" />
                  </label>{' '}
                  <label className="field field-full">
                    <span>How can we help?</span>
                    <textarea name="message" rows={4} />
                  </label>{' '}
                </div>
                <p className="form-error" role="alert" hidden>
                  Please fill in your name, a valid email address and an inquiry type.
                </p>
                <div className="form-actions">
                  {' '}
                  <button className="btn" type="submit">
                    Send message{' '}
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
                  </button>{' '}
                  <small>Your details stay private, in line with the NDPA 2023.</small>{' '}
                </div>
              </form>
              <div className="form-done" hidden>
                <h3>Thank you. We have your message.</h3>
                <p>A specialist will respond within 24 hours.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. WhatsApp + availability */}
        <section className="band sec">
          <div className="wrap channels">
            <div className="wa">
              <div className="wa-top">
                <span className="wa-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
                  </svg>
                </span>
              </div>
              <h2>WhatsApp support</h2>
              <p>
                Get straight answers to compliance questions from our team, without waiting for an email thread to
                start.
              </p>{' '}
              <a className="wa-num" href="https://wa.me/2347074141270">
                +234 707 414 1270
              </a>{' '}
              <small>Available 8:00 AM to 9:00 PM WAT, Monday to Saturday</small>{' '}
              <a className="btn" href="https://wa.me/2347074141270" target="_blank" rel="noopener">
                Chat on WhatsApp{' '}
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
            </div>
            <div className="hours">
              <div className="hours-head">
                <h2>When we are available</h2>
                <span className="status" id="office-status"></span>
              </div>
              <div className="hours-grid">
                <div>
                  <h3>Office hours (WAT)</h3>
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Day</th>
                        <th scope="col">Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Monday to Friday</td>
                        <td>8:00 AM to 6:00 PM</td>
                      </tr>
                      <tr>
                        <td>Saturday</td>
                        <td>9:00 AM to 2:00 PM</td>
                      </tr>
                      <tr>
                        <td>Sunday</td>
                        <td className="closed">Closed</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3>Response times (business hours)</h3>
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Channel</th>
                        <th scope="col">Typical response</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>WhatsApp</td>
                        <td>Within 5 minutes</td>
                      </tr>
                      <tr>
                        <td>Email</td>
                        <td>Within 24 hours, usually sooner</td>
                      </tr>
                      <tr>
                        <td>Phone</td>
                        <td>Immediate</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Emergency */}
        <section className="emergency sec">
          <div className="wrap emergency-grid">
            <div>
              {' '}
              <span className="kicker">Emergency support</span>{' '}
              <h2 className="h2">
                Facing an audit or a deadline that has <em>already passed?</em>
              </h2>
              <p className="lede">
                If a regulator has opened an examination or a filing deadline is about to be missed, waiting for office
                hours is not an option. Our TaxAnchor360 emergency support team is available 24 hours a day for critical
                compliance situations.
              </p>
            </div>{' '}
            <a className="hotline" href="tel:+2347008294357">
              <small>TaxAnchor360 emergency hotline</small>
              <strong>+234 700 TAX HELP</strong>
              <em>Available 24 hours a day, 7 days a week</em>
            </a>{' '}
          </div>
        </section>

        {/* 5. Offices + visit */}
        <section className="offices-sec">
          <div className="wrap head">
            <h2 className="h2">Where to find us</h2>{' '}
            <a className="text-link" href="mailto:info@pronalytics.ng?subject=International%20enquiry">
              Contact our international team
            </a>{' '}
          </div>
          <div className="map-band">
            <iframe
              title="Pronalytics Lagos office at The Philippi Centre, Alausa, Ikeja"
              src="https://maps.google.com/maps?q=Oluwalogbon%20House%20Alausa%20Ikeja%20Lagos&z=15&output=embed"
              loading="lazy"
            ></iframe>
          </div>
          <div className="wrap">
            <div className="offices">
              <article className="office office-hq">
                <div className="office-top">
                  <small>Headquarters, visit us</small>
                  <span className="clock" data-tz="Africa/Lagos"></span>
                </div>
                <h3>Lagos</h3>
                <p>
                  The Philippi Centre, Oluwalogbon House, Alausa, Ikeja, Lagos, Nigeria. Easily accessible from the main
                  business districts.
                </p>
                <dl>
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href="tel:+2347074141270">+234 707 414 1270</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href="mailto:info@pronalytics.ng">info@pronalytics.ng</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Hours</dt>
                    <dd>Monday to Friday, 8:00 AM to 6:00 PM WAT</dd>
                  </div>
                </dl>{' '}
                <a
                  className="map-link"
                  href="https://www.google.com/maps/search/?api=1&query=The+Philippi+Centre+Oluwalogbon+House+Alausa+Ikeja+Lagos"
                  target="_blank"
                  rel="noopener"
                >
                  Open in Maps{' '}
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>{' '}
              </article>
              <article className="office">
                <div className="office-top">
                  <small>United Kingdom</small>
                  <span className="clock" data-tz="Europe/London"></span>
                </div>
                <h3>London</h3>
                <p>128 City Road, London EC1V 2NX, United Kingdom</p>
                <a
                  className="map-link"
                  href="https://www.google.com/maps/search/?api=1&query=128+City+Road+London+EC1V+2NX"
                  target="_blank"
                  rel="noopener"
                >
                  View on map{' '}
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
              </article>
              <article className="office">
                <div className="office-top">
                  <small>Ireland</small>
                  <span className="clock" data-tz="Europe/Dublin"></span>
                </div>
                <h3>Dublin</h3>
                <p>SOBO House, Pearse Street Station, Dublin 2, D02BV90, Ireland</p>
                <a
                  className="map-link"
                  href="https://www.google.com/maps/search/?api=1&query=SOBO+House+Pearse+Street+Dublin+2+D02BV90"
                  target="_blank"
                  rel="noopener"
                >
                  View on map{' '}
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Partnerships */}
        <section className="wrap sec" id="partners">
          <div className="partner">
            <div>
              <h2>Partnership opportunities</h2>
              <p className="lede">
                We work with accounting firms, consultants and software providers who serve businesses carrying
                compliance obligations. If your clients need what we build, there is usually a way to work together.
              </p>
            </div>
            <div className="partner-side">
              {' '}
              <a className="partner-mail" href="mailto:partners@pronalytics.ng">
                partners@pronalytics.ng
              </a>{' '}
              <a className="text-link" href="#">
                Explore our partner ecosystem
              </a>{' '}
              <a className="text-link" href="#">
                See the organizations we work with
              </a>{' '}
            </div>
          </div>
        </section>
      </main>
      <Runtime />
    </>
  )
}
