# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Bun is the package manager only (lockfile `bun.lock`; add dependencies with `bun add`, not npm). Next and Payload run under Node (`node >= 24.22.3`): the scripts call `next` and `payload` directly, without `bun --bun`.

```bash
bun install                # install dependencies
bun run dev                # dev server on http://localhost:3000 (Next's default port)
bun run build              # production build (also the type check; there is no lint script)
bun run start              # next start; warns with standalone output, production runs `node server.js` (see Docker)
bun run test               # vitest (needs the pronalytics_cms_test database; it is wiped on every run)
bun run migrate            # payload migrate: apply pending migrations
bun run generate:types     # regenerate payload-types.ts after a collection change
bun run generate:importmap # regenerate app/(payload)/admin/importMap.js after adding an admin component
bun run cms:create-admin -- <email> "<name>"  # create the first admin and print their invite link
bun run cms:seed-demo      # demo users and posts for a fresh, migrated local DB; prints an access link per user
bun run cms:import-legacy  # one-off: the old CMS's posts from existing-blogs/; a dry run unless given `-- import`
```

There is no ESLint config or format script. Prettier settings live in `.prettierrc` (no semicolons, single quotes, 120 columns); match them by hand in TS/TSX. The ported `page-script.js` files keep their original static-site formatting (with semicolons); leave them as they are.

## Architecture

The Pronalytics marketing site (pronalytics.ng): Next.js 16 App Router, React 19, TypeScript, plain CSS. There are no UI or CSS libraries. It was ported from a static HTML site, and much of the code keeps that site's markup and behaviour on purpose.

### Three route groups

There is no `app/layout.tsx`: each group has its own root layout, all built on `components/RootDocument.tsx` (the `<html>` and `<head>`, Inter from Google Fonts, `rootMetadata` with `metadataBase` `https://pronalytics.ng`, and `rootViewport`). Unmatched URLs fall to `app/global-not-found.tsx` (`experimental.globalNotFound` in `next.config.ts`, required once there are several root layouts); `notFound()` inside site pages renders `app/(site)/not-found.tsx`.

- `app/(site)/`: the main site. `layout.tsx` wraps every page in `components/Header` and `components/Footer`. Pages: `/`, `/about`, `/taxanchor360`, `/tax-intelligence`, `/contact`, `/events`, `/blog`, `/blog/[slug]`, plus `/blog/rss.xml`. `/blog` and the article page read published posts from the CMS.
- `app/(landing)/nrs-e-invoicing/`: a standalone campaign landing page with no site header or footer. It is written as idiomatic React: `fx.tsx` holds client components (`LandingFx` for scroll reveals, count-ups and `[data-track]`; `LeadForm`; `TurnoverSelect`). Its classes use the `lp-` prefix and its styles are in `landing.css`.
- `app/(payload)/`: the CMS admin and API (see CMS below).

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

### CMS (blog)

Payload CMS 3.95.0 (pinned exactly; Next stays at 16.5) is embedded in the app. Postgres holds the content, Cloudflare R2 the images.

- **Routes:** `app/(payload)/` is Payload's generated admin (`/admin`) and API (`/api`) with its own root layout. `payload.config.ts` is at the repo root; `@payload-config` and `@/` resolve through `tsconfig.json`.
- **`cms/`:** `collections/` (Users, Media, Categories, Tags, Posts, Submissions, Subscribers), `access/roles.ts` (roles `writer | editor | admin`), `forms/` (the public form endpoint's logic, below), `hooks/`, `fields/`, `blocks/`, `admin/` (custom admin components, registered in the import map), `endpoints/accessLink.ts`, `jobs.ts`, `storage.ts` (R2 when all five `R2_*` variables are set, local `./media` otherwise), `queries.ts` (the cached public reads), `revalidate.ts`, `lexical.tsx` (rich text to JSX), plus helpers for search, reading time, formatting, RSS and preview. `migrations/` holds the schema migrations; `payload-types.ts` is generated and committed.
- **Public reads and caching:** pages call the functions in `cms/queries.ts` (Local API wrapped in `unstable_cache`, tags `posts`, `post:<slug>`, `categories`, `tags`). `'use cache'` is not used because it needs `cacheComponents`. Hooks in `cms/revalidate.ts` call `revalidateTag(tag, 'max')` (the two-argument form Next 16.5 needs) and `revalidatePath` on changes; unpublish and delete expire immediately. Every entry also expires after `CACHE_SECONDS` (60 s): Next keeps revalidated tags only in memory, so a restart forgets them and a change made outside the server (a script, a migration, SQL) clears nothing; the expiry bounds how long either can show. Nothing reads the database at build time: `sitemap.ts`, `robots.ts` and the RSS route are `force-dynamic`. In dev, `unstable_cache` data lives in `.next/dev/cache`.
- **Scheduled publishing:** Payload's jobs queue, but not `autoRun`: `revalidateTag` only works inside a route handler, so `instrumentation.ts` calls `GET http://127.0.0.1:$PORT/api/payload-jobs/run` every 60 s with `Authorization: Bearer $CRON_SECRET`. It is off when `CRON_SECRET` is unset or `JOBS_RUNNER=off`. The jobs access lock (editors and admins only; the cron bearer may run) lives in `jobsCollectionOverrides` in `cms/jobs.ts`, which Payload 3.95 marks experimental: re-check it, and the `payload-jobs` collection's access, on every Payload upgrade. Re-check `EMAIL` in `cms/forms/validate.ts` on every upgrade too: it mirrors the regex of Payload 3.95.0's email field, so the form route answers 400 (not 500) for addresses Payload would reject.
- **Auth:** there is no signup. Accounts exist only through `bun run cms:create-admin` (the first admin; refuses once one exists) and admin-issued access links afterwards (`issueAccessLink`, `POST /api/users/:id/access-link`). Nobody sets another person's password; public forgot-password and first-register are blocked in `users` hooks. Emails must end in `@pronalytics.ng`, passwords need 8+ characters, five failed logins lock for 15 minutes, sessions last 8 hours. Only editors and admins may publish. Editors can read the user records of editors and admins (the owner picker on submissions needs them); writers see only their own. In production Cloudflare Access adds a second factor on `/admin*` and `/api*`, and `proxy.ts` (Next 16's renamed middleware; Node runtime) enforces it in the app: without a valid `Cf-Access-Jwt-Assertion` (RS256, verified by `cms/access/cloudflare.ts` with `jose` against the team's certs, audience `CF_ACCESS_AUD`, issuer `https://$CF_ACCESS_TEAM_DOMAIN`) those paths answer 403, and 503 when either variable is missing. Exempt: `/api/payload-jobs/run` (bearer-checked) and `GET`/`HEAD /api/media/file/*`. It is off outside production and with `CF_ACCESS_ENFORCE=off` (the escape hatch until Access is set up). `NEXT_PUBLIC_SERVER_URL` must be set in production: it feeds the `csrf` and `cors` allow-lists.
- **IDs:** documents have UUIDv7 keys (`idType: 'uuidv7'` in `payload.config.ts`), so every `id` in `payload-types.ts` is a `string`. They are generated by Payload, not by Postgres, and sort by creation time. Payload's internal rows (`*_rels`, `*_texts`, array items) keep serial keys.
- **Local databases:** the Docker container `postgres` (Postgres 18, `localhost:5432`, user `postgres`) holds `pronalytics_cms_dev` (dev runs in push mode, so schema changes apply directly) and `pronalytics_cms_test` (vitest; wiped every run). Production runs the committed migrations with `push` off, so a schema change needs `bun run payload migrate:create <name>` and the migration committed. Don't run `migrate` against the dev or test databases. Copy `.env.example` to `.env` for the variables.
- **The categories seed migration uses the live config:** `migrations/20261209_181500_seed_categories.ts` creates the categories through the Local API, so on a fresh database it runs against whatever the `categories` collection says *now*. A new column on `categories` therefore needs its migration ordered before the seed (an earlier timestamp in its file name and in `migrations/index.ts`), or the seed rewritten as SQL; otherwise `migrate` on a fresh database fails at the seed. Check with a throwaway database.

### Deployment

The `Dockerfile` builds the app with `output: 'standalone'` on `node:24-slim` and runs `node server.js` as the `node` user on `PORT=8080`, `HOSTNAME=0.0.0.0` (the loopback jobs pinger and the platform health check both need that). The runner image also carries the production `node_modules`, `payload.config.ts`, `cms/`, `migrations/` and `scripts/` so `npx payload migrate` and `npm run cms:create-admin` work in it. `.do/app.yaml` is the App Platform spec (a `web` service and a pre-deploy `migrate` job). The setup steps, secrets and open items are in `docs/deploy/blog-cms.md`.

### Redirects

`next.config.ts` 301-redirects the old static URLs (`/about.html` → `/about`, etc.), `/news` → `/blog`, and the retired pages `/vat-reconciliation`, `/erp-integrations` and `/audit-readiness` to anchors on `/taxanchor360`. A page renamed or retired needs an entry here.

### Forms

The three forms (contact, e-invoicing lead, newsletter) post through `components/forms/post-form.js` to `POST /forms/[form]` (`app/(site)/forms/[form]/route.ts`; the logic is in `cms/forms/`, so tests call `handleFormPost` without HTTP). `[form]` is `contact`, `e-invoicing` or `newsletter`. The route is outside the Cloudflare Access matcher in `proxy.ts` (`/admin/:path*` and `/api/:path*`), so visitors can reach it. `post-form.js` adds `source_path` and any `utm_*` values from the page URL; `components/forms/FormGuard.tsx` adds the honeypot and the Turnstile widget to each form.

`handleFormPost` stops at the first failing check, in this order:

1. 404 for an unknown form.
2. 415 unless the content type is `multipart/form-data` or `application/x-www-form-urlencoded`.
3. 413 over 16,384 bytes, from the `Content-Length` header or the bytes actually read.
4. 400 if the body can't be parsed.
5. 403 in production if `Origin` isn't the origin of `NEXT_PUBLIC_SERVER_URL` (also 403 when that variable is unset); logged at `warn` with both origins.
6. 400 for any file part: the forms send text only.
7. The honeypot field `website`, filled: 200 `{ ok: true }` and nothing saved; logged at `info` with the form name.
8. 503 in production without `TURNSTILE_SECRET_KEY`; logged at `error`.
9. 403 if the Turnstile check fails (a siteverify error or no answer within 5 s counts as failed). `verifyTurnstile` logs siteverify's `error-codes`: `warn` for a missing or rejected secret, an error status or no answer, `info` for the rest.
10. 400 `{ ok: false, errors }` for validation errors, keyed by input name. Each form reads only its own fields (contact: names, email, phone, company, inquiry type, subject, message; e-invoicing: name, email, phone, turnover; both: `source_path` and `utm_*`); others are ignored.
11. Save through the Local API with `overrideAccess`. A newsletter address that is already subscribed (any case or surrounding whitespace) answers 200, so the response never shows who is subscribed. Any other database error answers 500.

Every response is JSON with `Cache-Control: no-store`; only Next's automatic 405 for non-POST methods isn't. Logs never carry field values, the token, the secret or the visitor's IP. Each `<form>` has `method="post"` and `action="/forms/<name>"`, so a submit before the scripts load posts to the endpoint (and shows its JSON) rather than putting the fields in a GET URL; the JS handlers call `preventDefault()`. Inputs carry `maxLength` matching the server caps (200, the contact message 5000). Select values and the form names are shared from `cms/forms/options.ts` by the collections, the validation and the forms.

Turnstile: outside production with no `TURNSTILE_SECRET_KEY` the check is skipped, and without `NEXT_PUBLIC_TURNSTILE_SITE_KEY` `FormGuard` renders only the honeypot. `.env.example` has Cloudflare's always-pass test keys (site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`). The site key is inlined at build time (a Dockerfile `ARG`/`ENV`, and `RUN_AND_BUILD_TIME` in `.do/app.yaml`), so changing it needs a rebuild; the secret is a run-time secret.

Saved entries go to two collections shown under Inbox in the admin: `submissions` (contact and e-invoicing) and `subscribers` (newsletter, one row per lowercased address). Only editors and admins can see them. The submitted fields are server-only: nobody can edit them, not even admins, and nothing is created through the API. Editors and admins update `status`, `owner` and `notes`; only admins delete. `cms/admin/NewSubmissions.tsx` shows the count of new submissions on the dashboard.

## Git

`staging` is the main branch and the base for pull requests.
