# Blog CMS: design

Date: 2026-12-09
Status: draft, awaiting review

## Goal

Let Pronalytics' non-technical writers write, review, schedule and publish articles for `/blog` without a developer, and give every article its own page at `/blog/[slug]`.

Today `/blog` is a list page filled by `app/(site)/blog/page-script.js` from nine hardcoded sample posts. The featured post is hardcoded, every card links to `#`, the pager is static ("408 articles") and there is no article page.

### Success criteria

- A writer can log in at `/admin`, write an article with images, preview it on the real site and submit it for review, with no developer involved.
- An editor can publish an article now or schedule it, and it is live within about a minute of the scheduled time.
- `/blog` lists real published articles with working category and tag filters, search, a featured post and pagination, all as server-rendered, crawlable URLs.
- Each article has its own page with correct metadata, Open Graph tags, JSON-LD, and entries in the sitemap and RSS feed.
- A writer cannot publish, even by calling the API directly.

## Decisions

| Topic | Decision |
|---|---|
| CMS | Payload 3, embedded in this Next.js app, admin at `/admin` |
| Database | The company's Postgres on a DigitalOcean Droplet, in a new database `pronalytics_cms` |
| Hosting | DigitalOcean App Platform, attached to the Droplet's VPC |
| Images | Cloudflare R2 through `@payloadcms/storage-s3`, served from a public custom domain |
| CDN and DNS | Cloudflare, proxied, SSL "Full (strict)" |
| Runtime | Next and Payload run under Node 24; Bun stays the package manager |
| Workflow | Writer submits, editor approves, with scheduled publishing |
| Taxonomy | Categories and tags, both editable in the CMS |
| Byline | Always "By Pronalytics" |
| Initial content | Start empty, except for the seeded categories |
| `/blog` data | Server-rendered from Payload's Local API, with filters in the URL |
| Authentication | Payload's built-in auth. Invite-only accounts through single-use links; no signup and no email provider. |
| Second factor | Cloudflare Access (Zero Trust, free plan) in front of `/admin*` and `/api*`, with an email one-time PIN restricted to `@pronalytics.ng` |

### Rejected alternatives

- **Hosted CMS** (Sanity, Contentful): rejected for monthly fees and external data; the company already runs Postgres.
- **Git-backed editor** (Keystatic, Tina): writers would need GitHub accounts, and every publish waits for a rebuild.
- **Cloudflare Workers** (with D1, or with Hyperdrive to the Droplet): about the same cost ($5 a month on Workers Paid), but it adds the OpenNext adapter and CPU limits per request, and Postgres through Hyperdrive is not a path Payload documents.
- **Client-side filtering over a JSON dump**, or the browser fetching from the REST API: worse for SEO and first load, and it doesn't scale to hundreds of posts.

## Data model

### `posts`

| Field | Type | Notes |
|---|---|---|
| `title` | text | Required |
| `slug` | text | Required and unique. Generated from the title until a writer edits it. Lowercase letters, digits and hyphens. |
| `previousSlugs` | array of text | Hidden. When a published post's slug changes, the old slug is added here; requests for it get a 301 to the current slug. |
| `excerpt` | textarea | Required, 240 characters at most. Used on the card, the featured block, the article standfirst and as the meta description fallback. |
| `category` | relationship → `categories` | Required, exactly one |
| `tags` | relationship → `tags`, many | Optional. Writers can create a tag inline. |
| `coverImage` | upload → `media` | Optional. Without one, the category's icon art is used. |
| `body` | Lexical rich text | Required. See "Editor features" below. |
| `featured` | checkbox | The newest published post with this checked leads `/blog`. If none is checked, the newest post leads. |
| `publishedAt` | date | Set on first publish if empty. Editors can change it. Shown on the site. |
| `readingTime` | number (minutes) | Read-only. Computed on save from the body at 220 words a minute, with a minimum of 1. |
| `reviewStatus` | select: `draft`, `in_review`, `changes_requested` | Sidebar field. See "Workflow". |
| `reviewNotes` | textarea | Editors write it when sending a post back. Writers can read but not edit it. |
| `seo.metaTitle` | text | Optional; falls back to `title` |
| `seo.metaDescription` | textarea | Optional; falls back to `excerpt` |
| `seo.ogImage` | upload → `media` | Optional; falls back to `coverImage`, then to the site default |
| `createdBy`, `updatedBy` | relationship → `users` | Set by hooks. Read-only and never shown publicly. |

Versions are enabled with `drafts: { autosave: true, schedulePublish: true }` and `maxPerDoc: 50`.

Editor features (Lexical): paragraphs, H2–H4, bold, italic, underline, ordered and unordered lists, links (internal and external), blockquotes, inline uploads with alt text and an optional caption, and a **Callout** block with a `tone` (`deadline`, `action`, `note`), an optional title and rich text. There is no raw HTML and there are no embeds.

### `categories`

| Field | Type | Notes |
|---|---|---|
| `name` | text | Required, unique |
| `slug` | text | Required, unique, generated from the name |
| `description` | text | One line. Used for chip tooltips and the category view's meta description. |
| `icon` | select | One of the 10 line icons already drawn in `page-script.js`'s `ART` map, plus their SVG paths, moved to `cms/icons.ts`. |
| `theme` | select: `navy`, `sky`, `gold`, `stone` | Maps to the existing `c-*` cover classes |
| `order` | number | Sets the chip order |

A migration seeds the 10 categories currently in `CATS`, with their descriptions, icons and themes. "All" is not a stored category.

### `tags`

`name` (required, unique) and `slug` (generated, unique).

### `media`

An upload collection stored in R2.

| Field | Notes |
|---|---|
| `alt` | Required |
| `caption` | Optional |

Image sizes, all WebP, made with `sharp`:

| Size | Dimensions |
|---|---|
| `card` | 800 wide |
| `hero` | 1800 wide |
| `og` | 1200×630, cropped |

### `users`

Auth collection (Payload's built-in local strategy): `email`, `name`, `role` (`writer`, `editor`, `admin`, default `writer`), `active` (checkbox, default true). Never exposed on the public site. See "Authentication and provisioning" for how accounts are created.

## Roles and access

| Action | Writer | Editor | Admin |
|---|---|---|---|
| Create posts, save drafts | yes | yes | yes |
| Edit posts | Only their own (`createdBy`) | All | All |
| Submit for review | yes | yes | yes |
| Publish, unpublish, schedule | no | yes | yes |
| Delete posts | Only their own posts that have never been published | yes | yes |
| Upload media, create tags | yes | yes | yes |
| Edit or delete media and tags | Only their own media; no tags | yes | yes |
| Manage categories | no | yes | yes |
| Invite users, copy reset links, deactivate, change roles | no | no | admin only |

How the server enforces it:

- A `beforeChange` hook on `posts` rejects with 403 any change by a writer that sets `_status` to `published`.
- The `payload-jobs` collection and the schedule-publish endpoint allow only editors and admins to create schedule jobs.
- Access functions return query constraints, so writers only see their own posts in the list, plus read access to published posts.

## Authentication and provisioning

There is no signup. Every account is created by an admin, and nobody ever sets or sends a password for someone else.

### Invite links

Payload's Local API `payload.forgotPassword({ disableEmail: true })` returns a reset token without sending an email. Invites and resets are built on it.

- **Invite:** an admin creates a user (email, name, role) in `/admin`. The account gets a random, unusable password. An admin-only **Copy invite link** button in the user's sidebar calls `POST /api/users/:id/access-link`, which generates a token and returns `<serverURL>/admin/reset/<token>`. The admin sends the link through any channel. The invitee opens it, sets their own password and is logged in.
- **Reset:** the same button, labelled **Copy reset link** once the user has set a password.
- **Tokens** are single-use (Payload clears them on reset) and expire after 48 hours (`auth.forgotPassword.expiration`). Generating a new link replaces the old one.
- **Deactivate:** an admin unchecks `active`. A `beforeLogin` hook rejects inactive users, and an `afterChange` hook clears their sessions so any open session ends. The user is kept, so `createdBy` and `updatedBy` on posts still resolve.

### Closing every way in

- `users.access.create`, `delete`, and updates to `role` and `active` are admin only, enforced on the server.
- A `beforeOperation` hook on `users` rejects the `forgotPassword` operation unless `req.context.accessLink` is set, which only the admin endpoint sets. The public `/api/users/forgot-password` endpoint therefore returns 403. Without an email adapter, Payload would otherwise log the reset link.
- **First admin:** `bun run cms:create-admin <email> <name>` (a `payload run` script) creates an admin and prints an invite link. It refuses to run if any admin exists. It is run once from the App Platform console after the first deploy. Payload's create-first-user screen and `/api/users/first-register` are blocked by a `beforeOperation` hook that rejects anonymous `create`. Cloudflare Access also shields `/admin` before the first admin exists.
- **Email domain:** a field validator only accepts addresses ending in `@pronalytics.ng`.

### Hardening

| Setting | Value |
|---|---|
| Minimum password length | 12, checked in a `beforeValidate` hook on reset and on password change |
| `maxLoginAttempts` | 5 |
| `lockTime` | 15 minutes |
| `tokenExpiration` (session length) | 8 hours |
| Cookies | `secure` and `sameSite: 'Lax'` in production; `csrf` set to the production origin |

### Cloudflare Access (second factor)

- A Zero Trust self-hosted application covers `pronalytics.ng/admin*` and `pronalytics.ng/api*`.
- Policy: allow emails ending in `@pronalytics.ng`, authenticated by one-time PIN. Cloudflare sends the PIN itself, so no email provider is needed. Session duration: 24 hours.
- The public site does not use `/api`: pages read through the Local API, and images are served from the R2 domain. Readers are therefore unaffected.
- Scheduled publishing runs inside the server process, not over HTTP, so Access does not block it.
- Free for up to 50 users. Cloudflare asks for a payment card at signup; seats beyond 50 cost $7 per user per month.
- Not enforced locally. The app's own auth works on its own.

## Workflow

1. **Draft.** A writer creates a post. `reviewStatus` is `draft` and autosave is on.
2. **Submit for review.** A custom sidebar button sets `reviewStatus` to `in_review`. The admin dashboard shows an "Awaiting review" panel listing those posts, and the post list has a saved filter for them.
3. **The editor decides:**
   - **Request changes:** sets `reviewStatus` to `changes_requested` with `reviewNotes`. The writer sees the notes at the top of the post.
   - **Publish:** Payload's publish button. A hook sets `publishedAt` if it is empty and resets `reviewStatus` to `draft` for the next round of edits.
   - **Schedule:** Payload's schedule-publish UI, with times in Africa/Lagos.
4. **Editing a live post.** A writer's changes save as a draft version while the published version stays live. The changes go live only when an editor publishes them.

Editors and admins may publish without the review step.

Scheduled publishing and unpublishing run on Payload's jobs queue. `instrumentation.ts` calls `/api/payload-jobs/run` on localhost every minute with a `CRON_SECRET` bearer token. Jobs therefore run inside a route handler, where `revalidateTag` works; `autoRun` would run them outside any request. App Platform keeps that process running.

No email notifications in v1.

## Preview

- The Preview button opens `/api/preview?slug=…`.
- The route checks the Payload session cookie (`payload.auth`), enables Next `draftMode()` and redirects to `/blog/[slug]`.
- In draft mode the article page fetches with `draft: true` and shows a fixed "Preview: not published" bar with an exit link (`/api/preview/exit`).
- Requests without a valid CMS session get 401. Draft-mode responses are never cached.

## Public pages

### `/blog` (`app/(site)/blog/`)

`page.tsx` becomes an async server component that reads `searchParams` (`category`, `tag`, `q`, `page`) and queries Payload's Local API.

- The hero, newsletter and closing call to action keep their markup. The newsletter and closing call to action move into shared components (`components/blog/Newsletter.tsx`, `components/blog/ClosingCta.tsx`), because the article page uses them too.
- **Chips:** links to `/blog` and `/blog?category=<slug>`, with `aria-pressed` on the active one. Categories with no published posts are hidden.
- **Search:** `<form method="get" action="/blog">` with `name="q"`. A small client component (`BlogSearch`) calls `router.replace` 300 ms after typing stops, with `scroll: false`, keeping the other parameters and resetting `page`. The `/` shortcut stays.
- **Tag view:** `?tag=<slug>` filters the grid and shows a "Tagged: X ×" pill above it.
- **Featured:** shown only on page 1 with no `category`, `tag` or `q`. It is excluded from that page's grid.
- **Grid:** 12 posts per page, newest `publishedAt` first. Cards keep the current markup and staggered `.enter` animation.
  - The cover is the `card` image size, or the category art panel (`c-<theme>` with the category icon) when there is no cover image.
- **Pager:** server-rendered links `?page=N` (keeping the other parameters) with ellipses and "Page X of Y · N articles". Hidden when there is one page. Out-of-range pages return `notFound()`.
- **Search filter:** search matches case-insensitive `like` on `title`, `excerpt`, category name and tag names.
- **Empty states:**
  - No posts published at all: a short "Our first articles are on the way" message pointing to the newsletter.
  - A filter or search with no results: the existing `#empty` block, with buttons that link to `/blog` and focus the search box.
- `page-script.js` drops its sample data, chip, grid and search code. It keeps the reveal observer, the newsletter form handler and the `/` shortcut.
- **Metadata:** canonical is `/blog`, plus `?category=` and `?page=` when present. `?q=` and `?tag=` views get `robots: noindex, follow`. The search placeholder no longer says "400+".

### `/blog/[slug]` (new, `app/(site)/blog/[slug]/`)

Uses the same four files as the other pages: `page.tsx`, `page.css`, `runtime.tsx`, `page-script.js`.

1. **Header:** breadcrumb (Blog › Category, linking to the filtered list), category tag, H1, excerpt as the standfirst, and a meta line: date (`d MMM yyyy`) · `N min read` · By Pronalytics.
2. **Cover:** the `hero` image size, or a wide category art panel.
3. **Body:** rendered with Payload's Lexical JSX converter, with custom converters for uploads (`<figure>` with `<figcaption>`, the `card` or `hero` size) and the Callout block. The column is about 68ch wide. Styles use only the existing tokens.
4. **Tags** (links to `/blog?tag=`) and **share buttons**: LinkedIn and WhatsApp share URLs, and a Copy link button with a "Copied" confirmation.
5. **Related:** 3 published posts from the same category, excluding this one, topped up with the newest posts.
6. The shared **Newsletter** and **ClosingCta**.

- **Metadata:** `generateMetadata` gives the title (`seo.metaTitle`, else `title`), description, canonical `/blog/<slug>`, and Open Graph `type: article` with `publishedTime`, `modifiedTime`, `section` (the category) and the `og` image.
- **JSON-LD:** `NewsArticle` with headline, description, image, `datePublished`, `dateModified`, and `author` and `publisher` set to Organization Pronalytics.
- **Missing posts:** an unknown or unpublished slug gets `notFound()`. A slug in another post's `previousSlugs` gets `permanentRedirect` to the current slug.

### Site-wide

- `app/sitemap.ts`: the static pages plus every published post (`lastModified` from `updatedAt`).
- `app/robots.ts`: allow everything except `/admin` and `/api`; point to the sitemap.
- `app/(site)/blog/rss.xml/route.ts`: RSS 2.0 of the latest 30 published posts.

### Caching and revalidation

- Public queries are wrapped in `unstable_cache` with the tags `posts`, `post:<slug>`, `categories` and `tags`. `'use cache'` is not used, because it needs `cacheComponents`, which changes rendering for the whole app, Payload's admin included.
- These hooks call `revalidateTag` for the affected tags and `revalidatePath` for `/blog`, `/blog/<slug>`, `/sitemap.xml` and `/blog/rss.xml`:
  - `afterChange` and `afterDelete` on `posts`, for publish, unpublish, a live edit or a scheduled job.
  - `afterChange` and `afterDelete` on `categories` and `tags`.
- Invalidation uses `revalidateTag(tag, 'max')` (the two-argument form Next 16.5 requires) and `revalidatePath`.
- No page queries the database at build time.

## Repo structure changes

- `payload.config.ts` (root): Postgres adapter (`push: false` in production, `migrationDir: migrations`), Lexical editor, S3 storage pointed at R2 when the `R2_*` environment variables are set (local disk otherwise), jobs access (`queue` limited to editors and admins; `run` limited to editors, admins or the `CRON_SECRET` bearer), `admin.timezones` with Africa/Lagos as the default, and the collections.
- `cms/collections/`, `cms/access/`, `cms/hooks/`, `cms/fields/`, `cms/icons.ts`, `cms/queries.ts` (the cached public read functions) and `cms/lexical.tsx` (the JSX converters).
- `payload-types.ts`: generated and committed.
- `migrations/`: the initial schema and the category seed.
- `app/(payload)/`: Payload's generated admin and API routes, with their own root layout.
- **Root layout split:**
  - `app/layout.tsx` is removed.
  - Its `<html>` and `<head>` (Inter, preconnects), `metadata` (`metadataBase`, icons, Open Graph site name) and `viewport` move to `components/RootDocument.tsx`.
  - New root layouts at `app/(site)/layout.tsx` (which already exists: it gains the document wrapper around the header and footer) and `app/(landing)/layout.tsx` use it.
  - `app/not-found.tsx` becomes `app/global-not-found.tsx` (`experimental.globalNotFound: true`) for unmatched URLs, plus `app/(site)/not-found.tsx` for `notFound()` thrown inside site pages.
- `next.config.ts` is wrapped with `withPayload`. The existing redirects are kept.
- **Dependencies:** `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, `@payloadcms/storage-s3`, `@payloadcms/ui`, `sharp`, `graphql`; dev dependency `vitest`. TypeScript goes up to `^6.0.3`. Versions are pinned to the current Payload 3 release that supports Next 16.5.
- **Scripts:**

  | Script | Command |
  |---|---|
  | `dev` | `next dev` |
  | `build` | `next build` |
  | `start` | `next start` |
  | `payload` | `payload` |
  | `migrate` | `payload migrate` |
  | `test` | the test runner |
  | `generate:types` | `payload generate:types` |

  All run under Node through `bun run`.
- `CLAUDE.md` is updated: the runtime change, the CMS architecture and the new commands.
- `.env.example`: `DATABASE_URL`, `PAYLOAD_SECRET`, `PREVIEW_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL`.

## Infrastructure

### Database (Droplet)

- A new database `pronalytics_cms`, owned by a new role `pronalytics_cms` that has rights only to that database.
- `pg_hba.conf` and the Droplet firewall allow port 5432 from the VPC CIDR only.
- The existing backup routine on that server must include `pronalytics_cms`. This is for the company to confirm.

### Images (R2)

- A bucket `pronalytics-media` with a public custom domain (for example `media.pronalytics.ng`).
- `generateFileURL` returns the public URL, so images never go through the app server.
- An API token scoped to that bucket.

### App Platform

- **Dockerfile:** `node:24-slim`, Bun installed for `bun install --frozen-lockfile`, `next build` with `output: 'standalone'`, and run as a non-root user.
- **App spec:**
  - One web service: basic instance, health check on `/`.
  - A pre-deploy job running `payload migrate`.
  - The `vpc` block set to the Droplet's VPC, in the **same region**.
  - Deploy on push to the production branch.
- Secrets are App Platform encrypted environment variables.
- The build step needs no database.

### Cloudflare

- The DNS record is proxied to the App Platform default domain, which also gets a custom domain.
- SSL mode "Full (strict)".
- A cache rule bypasses cache for `/admin*`, `/api*` and requests with the `__prerender_bypass` cookie (draft mode).
- Cloudflare Access protects `/admin*` and `/api*` (see "Authentication and provisioning").
- A rate-limiting rule on `POST /api/users/login`: 10 requests a minute per IP.

### Local development

- Uses the existing Docker container `postgres` on `localhost:5432`, with a database `pronalytics_cms_dev` for development and `pronalytics_cms_test` for tests.
- Uploads go to local disk when `R2_*` is unset.

## Testing

- **Test runner:** Vitest, running under Node, because Payload needs Node.
- **Access-control integration tests** (`tests/access.test.ts`), through Payload's Local API with `overrideAccess: false` against `pronalytics_cms_test`. They check that:
  - a writer can create a post and edit it, but cannot edit another writer's post;
  - a writer cannot publish (on create or update), cannot schedule, and cannot delete a published post;
  - an editor can publish, unpublish, schedule and delete;
  - writers cannot manage categories, and only admins can manage users;
  - the public (unauthenticated) API returns published posts only.
- **Auth integration tests** (`tests/auth.test.ts`). They check that:
  - anonymous and non-admin users cannot create users, change roles or deactivate users;
  - the public `forgotPassword` operation is rejected, and the admin access-link endpoint works for admins only;
  - an invite link sets a password once and fails on a second use, and an expired token fails;
  - an inactive user cannot log in;
  - a non-`@pronalytics.ng` email and a password under 12 characters are rejected;
  - `cms:create-admin` refuses to run when an admin exists.
- **Unit tests** for the slug generator, reading time, the search `where` builder and the pager range builder.
- `bun run build` passes.
- **Browser QA with Playwright before handover:**
  0. Admin invites a writer; the writer sets a password from the link; the link then fails on reuse.
  1. Writer creates a post with an image and a callout.
  2. Writer submits it.
  3. Editor requests changes.
  4. Writer resubmits.
  5. Editor previews it and schedules it 2 minutes ahead.
  6. The post goes live.
  7. Check `/blog`'s filters, search and pager, then the article page, sitemap and RSS.
  8. Unpublish it; the page returns 404.
  9. Rename the slug; the old slug returns a 301.

## Out of scope (v1)

- Email notifications, emailed invites and self-service "forgot password"
- In-app 2FA, passkeys and SSO (Cloudflare Access provides the second factor)
- Full-text search over article bodies
- Author profiles
- Newsletter delivery
- The contact form endpoint
- Importing existing content

## Open items for the company

1. Where the site is deployed today. This determines the DNS switch-over plan.
2. The Droplet's region. App Platform must use the same one, and ATL is not supported for VPC egress.
3. Postgres backups covering the new database.
4. The production branch App Platform deploys from (`staging` is the PR base; is there a `main`?).
5. Setting up Cloudflare Zero Trust on the Free plan, including the payment-card step at signup.
6. Who the first one or two admins are.
