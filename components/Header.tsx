'use client'

import { usePathname } from 'next/navigation'
import { FEATURE, NAV, pageKey } from './nav'
import { Arrow, Chevron, Logo } from './icons'

// Markup matches the static site exactly; components/site-script.js drives the menus.
export default function Header() {
  const page = pageKey(usePathname() ?? '/')
  const cur = (key: string) => (key === page ? ({ 'aria-current': 'page' } as const) : {})
  const groupOf = (key: string) => NAV.find((g) => g.items.some((i) => i.key === key))?.key

  return (
    <header className="px-header">
      <div className="px-bar">
        <a className="px-logo" href="/" aria-label="Pronalytics home">
          <Logo />
        </a>
        <nav className="px-nav" aria-label="Main">
          <ul>
            <li className="px-hl" aria-hidden="true" />
            {NAV.map((g) => (
              <li key={g.key}>
                <button
                  className={`px-trigger${groupOf(page) === g.key ? ' is-current' : ''}`}
                  type="button"
                  data-menu={g.key}
                  aria-expanded="false"
                  aria-controls="px-pop"
                >
                  {g.label} <Chevron />
                </button>
              </li>
            ))}
            <li>
              <a className="px-link" href="/contact" {...cur('contact')}>
                Contact
              </a>
            </li>
          </ul>
          <div className="px-pop" id="px-pop">
            <span className="px-caret" aria-hidden="true" />
            <div className="px-pop-bg" aria-hidden="true" />
            <div className="px-panels">
              {NAV.map((g) => {
                const f = FEATURE[g.key]
                return (
                  <div className="px-panel" data-panel={g.key} key={g.key}>
                    <div className={`px-split px-split-${g.key}`}>
                      <div className="px-list">
                        {g.items.map((it) => (
                          <a className="px-item" href={it.href} key={it.key} {...cur(it.key)}>
                            <span className="px-ico">
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d={it.icon} />
                              </svg>
                            </span>
                            <span>
                              <b>{it.name}</b>
                              <span>{it.desc}</span>
                            </span>
                          </a>
                        ))}
                      </div>
                      <a className="px-feat" href={f.href}>
                        <span className="px-feat-ico">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d={f.icon} />
                          </svg>
                        </span>
                        <span className="px-feat-body">
                          <b>{f.title}</b>
                          <span>{f.line}</span>
                          <i>
                            {f.cta} <Arrow />
                          </i>
                        </span>
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </nav>
        <a className="px-cta" href="/contact#message">
          Request a demo <Arrow />
        </a>
        <button className="px-burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="px-mobile">
          <i />
          <i />
          <i />
        </button>
      </div>
      <div className="px-mobile" id="px-mobile" aria-hidden="true">
        <div className="px-m-body">
          {NAV.map((g) => (
            <details className="px-m-acc" open={g.key === 'products'} key={g.key}>
              <summary>
                {g.label}
                <Chevron />
              </summary>
              <div className="px-m-list">
                {g.items.map((it) => (
                  <a className="px-m-item" href={it.href} key={it.key} {...cur(it.key)}>
                    <span className="px-m-ico">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={it.icon} />
                      </svg>
                    </span>
                    <span>
                      <b>{it.name}</b>
                      <small>{it.desc}</small>
                    </span>
                  </a>
                ))}
              </div>
            </details>
          ))}
          <a className="px-m-link" href="/contact" {...cur('contact')}>
            Contact
          </a>
        </div>
        <div className="px-m-foot">
          <a className="px-cta" href="/contact#message">
            Request a demo <Arrow />
          </a>
        </div>
      </div>
    </header>
  )
}
