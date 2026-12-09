import type { Metadata } from 'next'
import { SplitHeading } from '@/components/SplitHeading'
import Runtime from './runtime'
import './page.css'
// Shared styles load after the page's own, as on the static site, so they win ties.
import '@/app/globals.css'

export const metadata: Metadata = {
  title: { absolute: 'Events | Where Pronalytics Shows Up Across Africa' },
  description:
    'See the events Pronalytics attends across Africa, with photographs and write-ups from ecosystem gatherings, industry conferences and regulator forums.',
  keywords: [
    'Pronalytics events',
    'African innovation events',
    'compliance conferences Africa',
    'fintech events Africa',
    'AfriLabs Annual Gathering',
    'ecosystem gatherings',
  ],
  alternates: { canonical: '/events' },
  openGraph: {
    siteName: 'Pronalytics',
    type: 'website',
    title: 'Events | Where Pronalytics Shows Up Across Africa',
    description:
      'See the events Pronalytics attends across Africa, with photographs and write-ups from ecosystem gatherings, industry conferences and regulator forums.',
    url: '/events',
  },
}

export default function EventsPage() {
  return (
    <>
      <main>
        {/* Hero */}
        <section className="hero" id="hero">
          <div className="hbg" aria-hidden="true">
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
            <div>
              <SplitHeading data-split="" data-gold="across Africa" text="Events we attend across Africa" />
              <p className="hero-sub fade" style={{ transitionDelay: '.45s' }}>
                Compliance is not built from behind a desk. We show up where the people shaping African business are:
                ecosystem gatherings, industry conferences, regulator forums and partner events. This is where we have
                been and what came out of it.
              </p>
            </div>
            <div className="pass-wrap fade" style={{ transitionDelay: '.6s' }} aria-hidden="true">
              {' '}
              <span className="lanyard"></span>{' '}
              <div className="pass" id="pass">
                <div className="pass-top">
                  <div className="pass-logo">
                    <img src="/assets/pronalytics-mark.svg" alt="" />
                    Pronalytics
                  </div>
                  <div className="pass-ev">Delegate pass</div>
                </div>
                <div className="pass-body">
                  <div className="pass-row">
                    <span>Holder</span>
                    <b>Pronalytics team</b>
                  </div>
                  <div className="pass-row">
                    <span>Track</span>
                    <b className="pass-cyc" id="pass-cyc">
                      Ecosystem and innovation
                    </b>
                  </div>
                  <div className="pass-qr" id="pass-qr"></div>
                  <i className="pass-acc">All access</i>{' '}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Featured event */}
        <section className="sec wrap feat">
          <p className="label rv">Most recent</p>
          <div className="feat-photo ph rv">
            <svg viewBox="0 0 24 24">
              <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            </svg>
            <span className="ph-tag">Lead photograph</span>
          </div>
          <div className="feat-body">
            <div className="feat-meta rv">
              <h2>11th AfriLabs Annual Gathering</h2>
              <ul className="meta-list">
                <li>
                  <small>Location</small>
                  <span>Cotonou, Benin</span>
                </li>
                <li>
                  <small>Dates</small>
                  <span>18 to 20 November 2026</span>
                </li>
                <li>
                  <small>Website</small>
                  <a href="https://afrilabs.com" target="_blank" rel="noopener">
                    afrilabs.com
                  </a>
                </li>
              </ul>
            </div>
            <div className="writeup rv" data-d="1" id="writeup">
              <p>
                We went to Cotonou because the founders, hubs and investors building Africa's next generation of
                companies are often the first to feel new e-invoicing and tax reporting rules, usually without a finance
                team to absorb them.
              </p>
              <div className="wu-more">
                <div>
                  <p>
                    Over three days we spoke with hub leaders, founders and ecosystem partners from across the continent
                    about what compliance actually costs a young business, and where it gets in the way of growth.
                  </p>
                  <p>
                    The questions were remarkably consistent from market to market: which rules apply, when they start,
                    and what it takes to be ready. That is now shaping what we publish and how we bring smaller
                    businesses onto TaxAnchor360.
                  </p>
                </div>
              </div>{' '}
              <button className="pill pill-ink" type="button" id="wu-btn">
                Read the write-up{' '}
                <span className="ar">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </span>
              </button>{' '}
            </div>
          </div>
          <div className="gallery">
            <figure className="g-wide g-tall rv">
              <div className="ph">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <figcaption>Caption to come</figcaption>
            </figure>
            <figure className="rv" data-d="1">
              <div className="ph">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <figcaption>Caption to come</figcaption>
            </figure>
            <figure className="rv" data-d="2">
              <div className="ph">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <figcaption>Caption to come</figcaption>
            </figure>
            <figure className="rv" data-d="1">
              <div className="ph">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <figcaption>Caption to come</figcaption>
            </figure>
            <figure className="rv" data-d="2">
              <div className="ph">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <figcaption>Caption to come</figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Past events */}
        <section className="sec past">
          <div className="wrap">
            <div className="past-head">
              <div>
                <p className="label rv">Past events</p>
                <h2 className="rv">Where we have been</h2>
              </div>
              <p className="lede rv" data-d="1">
                Every event we attend, with photographs and a short account of what happened.
              </p>
            </div>
            <div className="filters rv" id="filters" role="tablist">
              {' '}
              <button className="on" data-f="all">
                All
              </button>
              <button data-f="eco">Ecosystem and innovation</button>
              <button data-f="ind">Industry and sector</button>
              <button data-f="reg">Regulatory and policy</button>
              <button data-f="par">Partner events</button>{' '}
            </div>
            <div className="pe-grid" id="pe-grid"></div>
            <div className="empty" id="pe-empty" hidden>
              {' '}
              <span className="empty-ico">
                <svg viewBox="0 0 24 24">
                  <path d="M4 5h16v15H4z M4 10h16 M9 3v4 M15 3v4 M8 14h4" />
                </svg>
              </span>{' '}
              <p>
                Our first write-ups are on their way. In the meantime, you can{' '}
                <a href="/blog">read what we publish on compliance across African markets</a>.
              </p>
            </div>
            <div className="pe-more">
              <button className="pill pill-line" type="button" id="pe-more">
                See earlier events
              </button>
            </div>
          </div>
        </section>

        {/* 3. Upcoming (hidden entirely when nothing is scheduled) */}
        <section className="sec wrap upcoming" id="upcoming" hidden>
          <div className="up-head">
            <div>
              <p className="label rv">Upcoming</p>
              <h2 className="rv">
                Where to find us <span className="gold-t gold-run">next</span>
              </h2>
            </div>
            <p className="lede rv" data-d="1">
              If you are attending one of these, we would welcome the conversation.
            </p>
          </div>
          <div className="up-list" id="up-list"></div>{' '}
          <a className="pill pill-ink up-cta rv" href="/contact#message">
            Book a meeting with our team{' '}
            <span className="ar">
              <svg viewBox="0 0 24 24">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </a>{' '}
        </section>

        {/* 4. Why we attend */}
        <section className="sec why" id="why">
          <div className="wrap">
            <div className="why-top">
              <div>
                <p className="label rv">Why we attend</p>
                <h2 className="rv">Why we are in these rooms</h2>
              </div>
              <div className="gap rv" data-d="1" aria-hidden="true">
                <span className="g-dot"></span>
                <span className="g-line l"></span>
                <span className="g-mid"></span>
                <span className="g-line r"></span>
                <span className="g-dot"></span>
              </div>
            </div>
            <p className="why-lead rv">
              Compliance rules are written in one place and felt in another. The gap between the two is where businesses
              get caught, and it closes fastest in conversation: with regulators who explain intent, with hubs and
              investors who see what their portfolios are struggling with, and with finance teams who describe what the
              rule actually costs them in practice.
            </p>
            <div className="why-cols">
              <p className="rv">
                We go to listen as much as to be seen. What we learn at these events ends up in the product, in what we
                publish, and in the advice we give.
              </p>
              <p className="rv" data-d="1">
                It is also how a compliance partner earns trust across borders. You cannot claim to understand a market
                you have never set foot in.
              </p>
            </div>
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
            <h2>Meeting us somewhere soon?</h2>
            <p className="lede">
              If you are attending an event we will be at, or you would simply rather talk than read, book a 30-minute
              conversation. We will look at where your compliance stands today and tell you plainly what the rules
              require of you.
            </p>
            <div className="close-ctas">
              {' '}
              <a className="pill pill-ink" href="/contact#message">
                Book a conversation{' '}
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
