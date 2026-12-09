import { NAV } from './nav'
import { Logo } from './icons'

function Col({ group, extra }: { group: (typeof NAV)[number]; extra?: React.ReactNode }) {
  return (
    <div className="px-f-col">
      <h4>{group.label}</h4>
      <ul>
        {group.items.map((it) => (
          <li key={it.key}>
            <a href={it.href}>{it.name}</a>
          </li>
        ))}
        {extra}
      </ul>
    </div>
  )
}

export default function Footer() {
  const [products, services, company] = NAV
  return (
    <footer className="px-footer">
      <div className="px-f-wrap px-f-top">
        <div className="px-f-brand">
          <a className="px-logo" href="/" aria-label="Pronalytics home">
            <Logo />
          </a>
        </div>
        <Col group={products} />
        <Col group={services} />
        <Col
          group={company}
          extra={
            <li>
              <a href="/contact">Contact</a>
            </li>
          }
        />
        <div className="px-f-col px-f-contact">
          <h4>Contact</h4>
          <ul>
            <li>
              <small>Email</small>
              <a href="mailto:info@pronalytics.ng">info@pronalytics.ng</a>
            </li>
            <li>
              <small>Phone</small>
              <a href="tel:+2347074141270">+234 707 414 1270</a>
            </li>
            <li>
              <small>Offices</small>
              <span>Lagos &middot; London &middot; Dublin</span>
            </li>
          </ul>
        </div>
      </div>
      <p className="px-f-mark" aria-hidden="true">
        Pronalytics<span>.</span>
      </p>
      <div className="px-f-wrap px-f-base">
        <span>
          &copy; <span id="px-year">{new Date().getFullYear()}</span> Pronalytics Limited. All rights reserved.
        </span>
        <nav aria-label="Legal">
          <a href="#">Privacy policy</a>
          <a href="#">Acceptable use policy</a>
          <a href="#">Terms of service</a>
        </nav>
      </div>
    </footer>
  )
}
