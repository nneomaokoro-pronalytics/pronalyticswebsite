# Form submissions: design

Date: 2026-12-10
Status: draft, awaiting review

## Goal

Store what visitors send through the site's forms and let the team work it in the CMS admin.

Today none of the three forms sends anything. The contact page posts to `FORM_ENDPOINT` in `app/(site)/contact/page-script.js`, which is an empty string, yet it still shows the "sent" panel. The landing page's `LeadForm` only calls `preventDefault()`. The newsletter form on `/blog` and on every article validates the address and shows "You are subscribed". Every submission made today is lost.

### Success criteria

- A contact or e-invoicing lead submission appears in the admin within seconds, with everything the visitor entered, the page it came from and any UTM values.
- Editors and admins can work submissions as a queue: set a status, assign an owner, keep internal notes, and filter the list by status, form and owner.
- Newsletter signups are kept in their own Subscribers list, one row per address.
- Writers cannot see either list, and nobody can change what a visitor submitted.
- A bot that does not pass Turnstile, or that fills the honeypot, saves nothing.

## Decisions

| Topic | Decision |
|---|---|
| Use of submissions | A queue: status, owner and notes. No email alerts. |
| Forms in the queue | Contact (`/contact`) and e-invoicing lead (`/nrs-e-invoicing`) |
| Newsletter | Collected now in a separate `subscribers` collection, no statuses; sending comes later with a mailing tool |
| Access | Editors and admins read and work both lists; only admins delete; writers see neither |
| Spam protection | Cloudflare Turnstile (`interaction-only`) plus a hidden honeypot field; no in-app rate limiting |
| Architecture | Our own Payload collections, written through the Local API from one public Next route handler |
| Endpoint | `POST /forms/[form]`, outside `/admin` and `/api` so Cloudflare Access does not apply |
| Admin | Payload's standard list and edit views, plus a "New submissions" dashboard panel |
| Retention | No automatic deletion; admins delete by hand |
| Personal data kept | What the visitor typed, the page path and UTM values. No IP address or user agent. |

### Rejected alternatives

- **Payload's form-builder plugin:** forms are defined in the CMS, but ours are hand-built markup, so each form would be kept in two places. It stores answers as a key/value array, so the list cannot filter by turnover or inquiry type. Its submit endpoint is under `/api`, which Cloudflare Access blocks in production. A queue would still need overrides for status and owner.
- **Server Actions:** fit `LeadForm` (React), but the contact and newsletter forms are imperative page scripts that cannot call a Server Action cleanly, so a route handler would be needed anyway.
- **In-app rate limiting:** App Platform may run several instances, each with its own counter. If spam gets past Turnstile, add a Cloudflare WAF rate-limiting rule on `/forms/*` instead.

## Data model

Both collections sit in the admin group **Inbox**.

### `submissions`

| Field | Type | Notes |
|---|---|---|
| `form` | select: `contact`, `e-invoicing`; required | Which form sent it |
| `name` | text, required | Contact's first and last names joined with a space |
| `email` | email, required | |
| `phone` | text | |
| `company` | text | Contact only |
| `inquiryType` | select from `INQUIRY_TYPES` | Contact only |
| `subject` | text | Contact only |
| `message` | textarea | Contact only |
| `turnover` | select from `TURNOVERS` | E-invoicing only |
| `sourcePath` | text | Path of the page the form was on |
| `utm` | group: `source`, `medium`, `campaign` (text) | From the page URL's `utm_*` parameters, when present |
| `status` | select: `new`, `contacted`, `closed`; required; default `new` | The queue |
| `owner` | relationship to `users` | `filterOptions` limits it to editors and admins. Users' read access widens so editors can read editors' and admins' records (writers still read only themselves), otherwise an editor's picker would list only themselves |
| `notes` | textarea | Internal |

- Every field from `form` to `utm` is server-only: field access `create` and `update` return false, as Posts' server-only fields do. Only `status`, `owner` and `notes` can be edited in the admin.
- Collection access: `read` and `update` for editors and admins (`isEditorOrAdmin`), `delete` for admins (`isAdmin`), `create` false. The route handler writes with `overrideAccess: true`.
- `admin`: `useAsTitle: 'name'`, `defaultColumns: ['name', 'form', 'status', 'owner', 'createdAt']`, default sort `-createdAt`, `group: 'Inbox'`, `hidden` for anyone who is not an editor or admin.

### `subscribers`

| Field | Type | Notes |
|---|---|---|
| `email` | email, required, unique | Stored trimmed and lowercased |
| `sourcePath` | text | |

- Same access and `admin.group`/`hidden` as `submissions`. `useAsTitle: 'email'`, default sort `-createdAt`.
- Signing up an address that already exists answers exactly as a new signup does and creates nothing, so the response does not reveal who is subscribed.

### Shared options

`cms/forms/options.ts` exports `INQUIRY_TYPES` (the eight options now hardcoded in `app/(site)/contact/page.tsx`) and `TURNOVERS` (the four options now passed to `TurnoverSelect`). The page markup, the collections' select fields and the validator all read them.

### Schema

New collections are added to `payload.config.ts` before Posts (tests reset in reverse order, and Posts must stay last). One new migration from `bun run payload migrate:create forms`, committed with its JSON snapshot. It does not touch `categories`, so the seed-ordering caveat does not apply. Check it with `migrate` on a throwaway database. `payload-types.ts` is regenerated.

## Endpoint

`app/(site)/forms/[form]/route.ts`, exporting `POST` only. `[form]` is `contact`, `e-invoicing` or `newsletter`; anything else is 404. The handler logic lives in `cms/forms/` (validation, Turnstile verification, saving) so it can be tested without HTTP.

Checks run in this order and stop at the first failure:

1. **Body:** `Content-Type` must be `multipart/form-data` or `application/x-www-form-urlencoded` (else 415), and `Content-Length` at most 16 KB (else 413).
2. **Origin:** in production the `Origin` header must equal the origin of `NEXT_PUBLIC_SERVER_URL` (else 403).
3. **Honeypot:** if the field `website` is non-empty, answer 200 `{ ok: true }` and save nothing.
4. **Turnstile:** verify the `cf-turnstile-response` field against `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `TURNSTILE_SECRET_KEY` and the `CF-Connecting-IP` header as `remoteip`. A failed or errored check answers 403 `{ ok: false, error: 'verification' }`. In production, with `TURNSTILE_SECRET_KEY` unset, answer 503 and save nothing.
5. **Validation:** trim every value; cap lengths (names, email, company, subject, phone and UTM values 200 characters; message 5,000; path 500); check email format; select values must be in the shared options. Required:
   - contact: `first_name`, `last_name`, `email`, `inquiry_type`
   - e-invoicing: `name`, `email`
   - newsletter: `email`

   Failure answers 400 `{ ok: false, errors: { <field>: <message> } }`, keyed by the form's input names.
6. **Save** through the Local API with `overrideAccess: true`, including `source_path` and `utm_source`, `utm_medium`, `utm_campaign` from the body. Answer 200 `{ ok: true }`. A database error is logged and answers 500 `{ ok: false }`.

Every response is JSON with `Cache-Control: no-store`.

### Environment

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Renders the widget (public) |
| `TURNSTILE_SECRET_KEY` | Verifies tokens (secret) |

`.env.example` ships Cloudflare's documented always-pass test keys (site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`; confirm against Cloudflare's docs while implementing), so dev runs the same verification code with no Cloudflare account. Production uses a Turnstile widget created for `pronalytics.ng`. The `(site)` pages are prerendered and Next inlines `NEXT_PUBLIC_*` at build time, so the site key goes into the Dockerfile's build args and `.do/app.yaml` with `RUN_AND_BUILD_TIME`, like `NEXT_PUBLIC_SERVER_URL`.

## Changes to the forms

### Shared pieces

- `components/forms/FormGuard.tsx`: renders the honeypot (`name="website"`, visually hidden, `tabIndex={-1}`, `autoComplete="off"`, `aria-hidden`) and a Turnstile widget (`class="cf-turnstile"`, `data-sitekey`, `data-appearance="interaction-only"`), and loads `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` with `next/script`, rendering the widget explicitly (implicit rendering misses widgets added after a client-side navigation). The widget adds its token as a hidden field in the form. Each form includes `<FormGuard />` inside its `<form>`. The site sets no Content Security Policy, so nothing else needs to allow Cloudflare's script.
- `components/forms/post-form.js`: a plain-JS module the page scripts can import. `postForm(form, url)` builds `FormData` from the form, adds `source_path` and any `utm_*` values from `location`, posts it, and resolves to `{ ok, errors }` (a network error resolves to `{ ok: false }`). When the answer is not ok it calls `turnstile.reset()` on the form's widget, because tokens are single-use.

### Contact (`/contact`)

- `page.tsx`: render the `inquiry_type` options from `INQUIRY_TYPES`; add `<FormGuard />`.
- `page-script.js`: use `postForm(form, '/forms/contact')` in the existing submit handler. Keep the existing "Sending..." state, `.form-done` panel and `.form-error` message. On a 400, add `.invalid` to the fields named in `errors`. Keep the file's existing formatting.

### E-invoicing lead form (`/nrs-e-invoicing`)

- `fx.tsx`: `LeadForm` posts with `postForm(form, '/forms/e-invoicing')` and keeps idle, sending, sent and error state. The browser's own required-field checks stay. While sending, the submit button is disabled. On success the form's content is replaced by a thank-you panel: "Thank you. Our team will be in touch shortly to talk through your compliance status." On error, a message appears above the button: "Something went wrong. Please try again or email info@pronalytics.ng."
- `page.tsx`: pass `TURNOVERS` to `TurnoverSelect`; add `<FormGuard />`.
- `landing.css`: `lp-` styles for the thank-you panel and the error message, using the shared tokens.

### Newsletter (`/blog`, `/blog/[slug]`)

- `components/blog/Newsletter.tsx`: add `name="email"` to the input and `<FormGuard />` to the form. Change the note to "We never share your address, and you can unsubscribe at any time." (there is no one-click unsubscribe yet).
- `app/(site)/blog/page-script.js` and `app/(site)/blog/[slug]/page-script.js`: after the existing format check, call `postForm(nf, '/forms/newsletter')`; show `nl-done` on success, and on failure put an error in `nl-note` with the `err` class.

## Admin

- Payload's standard list and edit views for both collections, configured as above.
- `cms/admin/NewSubmissions.tsx`: a dashboard panel, registered in `beforeDashboard` next to `AwaitingReview`, showing "New submissions: N" and linking to the submissions list filtered to `status = new`. It renders nothing for writers. Regenerate the import map.

## Testing

Vitest against `pronalytics_cms_test`, following the existing suites in `tests/`.

- **Validation:** required fields per form, length caps, email format, select values limited to the shared options, contact names joined.
- **Route:** unknown form 404; wrong content type 415; oversize body 413; wrong `Origin` in production 403; filled honeypot answers 200 and saves nothing; failed Turnstile 403 (siteverify stubbed); missing secret in production 503; valid contact and e-invoicing submissions answer 200 and create a document with `sourcePath` and `utm`; newsletter signup twice answers 200 both times and leaves one row.
- **Access:** a writer cannot read either collection; an editor can read and update `status`, `owner` and `notes` but not submitted fields, and cannot delete; an admin can delete; nobody can create through the REST API.
- **Migration:** `migrate` on a throwaway database applies all migrations cleanly.
- **By hand in dev, with the test keys:** submit each form and find the entry in the admin; check the thank-you and error states.

## Docs

- `CLAUDE.md`: rewrite the "Forms" section (endpoint, collections, Turnstile, `post-form.js`, `FormGuard`).
- `.env.example`: the two Turnstile variables with the test keys.
- `docs/deploy/blog-cms.md`: create the Turnstile widget for `pronalytics.ng` and set both variables in App Platform.

## Open items outside this work

- **Privacy notice (blocker before go-live).** The "Privacy policy" links in `components/Footer.tsx` and on the landing page point to `#`. The site will collect personal data, so the owner of NDPA compliance needs to publish a privacy notice and the links need to point to it.
- **Retention period.** Whoever owns NDPA compliance should decide how long submissions and subscribers are kept. Automatic deletion can be added as a scheduled job afterwards.
- **Unsubscribe and sending.** Choosing a mailing tool, importing subscribers and adding one-click unsubscribe are a later project.
- **Rate limiting.** If spam gets past Turnstile, add a Cloudflare WAF rate-limiting rule on `/forms/*`.
