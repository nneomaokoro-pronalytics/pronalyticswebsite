# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Bun is the package manager and the runtime: the scripts run Next with `bun --bun`, so Next executes under Bun rather than Node. The lockfile is `bun.lock`; add dependencies with `bun add`, not npm.

```bash
bun install      # install dependencies
bun run dev      # dev server on http://localhost:3000 (Next's default port)
bun run build    # production build (also the only type check: there is no lint or test script)
bun run start    # serve the production build
```

There is no test suite, ESLint config or format script. Prettier settings live in `.prettierrc` (no semicolons, single quotes, 120 columns); match them by hand in TS/TSX. The ported `page-script.js` files keep their original static-site formatting (with semicolons); leave them as they are.

## Architecture

The Pronalytics marketing site (pronalytics.ng): Next.js 16 App Router, React 19, TypeScript, plain CSS. There are no UI or CSS libraries. It was ported from a static HTML site, and much of the code keeps that site's markup and behaviour on purpose.

### Two route groups

- `app/(site)/`: the main site. `layout.tsx` wraps every page in `components/Header` and `components/Footer`. Pages: `/`, `/about`, `/taxanchor360`, `/tax-intelligence`, `/contact`, `/events`, `/blog`.
- `app/(landing)/nrs-e-invoicing/`: a standalone campaign landing page with no site header or footer. It is written as idiomatic React: `fx.tsx` holds client components (`LandingFx` for scroll reveals, count-ups and `[data-track]`; `LeadForm`; `TurnoverSelect`). Its classes use the `lp-` prefix and its styles are in `landing.css`.

### How a `(site)` page is put together

Each page folder has four files:

- `page.tsx`: a server component holding the static markup (ported HTML as JSX) and `metadata`, which carries title, description, keywords, canonical and Open Graph.
- `page.css`: the page's styles. It is imported before `@/app/globals.css`, so the shared styles win ties. Keep that import order.
- `runtime.tsx`: a client component that returns `null` and calls `boot(run, vendorScripts)` in a `useEffect`.
- `page-script.js`: `export default function run()` wrapping the original imperative DOM script (IntersectionObserver reveals on `.rv`, word splitting on `[data-split]`, carousels, modals and so on). It queries DOM ids and classes in the page's markup, so a rename in `page.tsx` has to be made here too.

`components/boot.ts` runs the scripts in the static site's order: it loads any vendor scripts one after another (from `public/assets/`, e.g. the topojson and `planet.js` globe used by home and about), wires the `data-remove-on-error` (images) and `data-no-submit` (forms) attributes, runs the page script, then runs `components/site-script.js`. That last script drives the shared header: the morphing mega menu, the scroll pill, the mobile overlay and the footer year.

`reactStrictMode` is off in `next.config.ts` because these scripts set up their animations once by hand, and StrictMode's double effect run would set them up twice. Don't turn it back on without making the scripts idempotent.

### Shared pieces

- `components/nav.ts` is the single source of navigation: header menus, mobile menu and footer columns all read `NAV`, and `FEATURE` holds the card on the right of each dropdown. `pageKey()` maps a pathname to a nav key for the `aria-current` and `is-current` state. Some nav entries point to routes that don't exist yet (`/aml`, `/kyc`, `/audit`, `/capacity-building`, `/supply-chain-finance`).
- `app/globals.css` holds the site's one set of design tokens (`--ink`, `--stone`, `--rule`, `--gold`, `--ease`, `--r` and so on) and the header and footer styles. Every page and the landing page read these tokens; don't redefine them in a page's CSS. The exception is `--sec` (section spacing), which each page sets in a `:root` block at the top of its own CSS: there's deliberately no default in `globals.css`, because it's imported after the page CSS and would win. Shared classes use the `px-` prefix.
- `components/Header.tsx` reproduces the static site's markup exactly, because `site-script.js` relies on its class names and `data-menu`/`data-panel` attributes.
- `types/css-vars.d.ts` allows CSS custom properties in inline `style` props (`style={{ '--d': '.2s' }}`).
- Fonts: Inter, loaded from Google Fonts in `app/layout.tsx`. `metadataBase` is `https://pronalytics.ng`.

### Redirects

`next.config.ts` 301-redirects the old static URLs (`/about.html` → `/about`, etc.), `/news` → `/blog`, and the retired pages `/vat-reconciliation`, `/erp-integrations` and `/audit-readiness` to anchors on `/taxanchor360`. A page renamed or retired needs an entry here.

### Forms

Neither form submits anywhere yet. The contact page posts to `FORM_ENDPOINT` in `app/(site)/contact/page-script.js`, which is an empty string, and the landing page's `LeadForm` only prevents the default submit.

## Git

`staging` is the main branch and the base for pull requests.
