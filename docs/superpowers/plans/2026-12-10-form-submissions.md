# Form Submissions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The contact form, the e-invoicing lead form and the newsletter form save what visitors send, and editors and admins work contact and lead submissions as a queue in the CMS admin.

**Architecture:**
- Two Payload collections, `submissions` (a queue with status, owner and notes) and `subscribers`, readable by editors and admins only.
- One public route handler, `POST /forms/[form]`, outside `/admin` and `/api` (so Cloudflare Access does not apply). It checks the body, origin, honeypot and Cloudflare Turnstile, validates the fields and writes through the Local API. The logic lives in `cms/forms/` with its dependencies injected, so tests call it without HTTP.
- The three forms post through one shared browser helper and render one shared guard component (honeypot and Turnstile widget).

**Tech Stack:** Next.js 16.5 App Router, React 19, Payload 3.95 on Postgres, Cloudflare Turnstile, vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-form-submissions-design.md`

## Global Constraints

- Prettier style by hand in TS/TSX: no semicolons, single quotes, 120 columns. `page-script.js` files keep their own style (semicolons); match the surrounding code.
- Add dependencies with `bun add` only. This plan needs none.
- Only editors and admins can read and update `submissions` and `subscribers`; only admins delete; nobody creates through the API (`create: () => false`), the route writes with `overrideAccess: true`.
- Fields a visitor submitted are server-only: field access `create` and `update` return `() => false`.
- Store no IP address and no user agent.
- Every response from `/forms/*` is JSON with `Cache-Control: no-store`.
- Copy, verbatim:
  - Lead form success: "Thank you. Our team will be in touch shortly to talk through your compliance status."
  - Lead form error: "Something went wrong. Please try again or email info@pronalytics.ng."
  - Newsletter note: "We never share your address, and you can unsubscribe at any time."
- `payload.config.ts` collection order: `[Users, Media, Categories, Tags, Submissions, Subscribers, Posts]` (Posts stays last; `resetDb` deletes in reverse).
- Schema changes go through a committed migration (`bun run payload migrate:create forms`). Never run `migrate` against the dev or test databases.
- `bun run test` wipes `pronalytics_cms_test`; that is expected.

## Review Focus

1. **Empty optional selects:** the lead form posts `turnover=""` when nothing was picked; it must save with no turnover, not fail validation. (Task 1 test.)
2. **Newsletter duplicates by case, whitespace or race:** ` Foo@Example.com ` after `foo@example.com` is the same subscriber; a unique-constraint error on create answers 200, not 500. (Task 3 test.)
3. **Oversize body without `Content-Length`:** the 16 KB cap applies to the bytes actually read, not only the header. (Task 3 test.)
4. **Repeated keys and file parts in the form data:** the first string value of a key is used; a `File` value for any field answers 400. (Task 1 and Task 3 tests.)
5. **Turnstile unreachable or slow:** siteverify that throws or takes over 5 s counts as a failed check (403) and saves nothing. (Task 3 test.)

---

### Task 1: Shared options and validation

**Files:**
- Create: `cms/forms/options.ts`
- Create: `cms/forms/validate.ts`
- Test: `tests/formsValidate.test.ts`

**Interfaces:**
- Produces:
  - `INQUIRY_TYPES` (readonly tuple, exactly: `'Compliance readiness', 'E-invoicing', 'Tax compliance', 'AML and KYC', 'Audit support', 'Training', 'Technical partnership', 'Something else'`)
  - `TURNOVERS` (readonly tuple, exactly: `'Above ₦5 billion', '₦1 billion to ₦5 billion', 'Below ₦1 billion', 'Not sure'`)
  - `FORM_NAMES = ['contact', 'e-invoicing', 'newsletter'] as const`; `type FormName = (typeof FORM_NAMES)[number]`; `isFormName(s: string): s is FormName`
  - `type SubmissionInput = { form: 'contact' | 'e-invoicing'; name: string; email: string; phone?: string; company?: string; inquiryType?: InquiryType; subject?: string; message?: string; turnover?: Turnover; sourcePath?: string; utm?: { source?: string; medium?: string; campaign?: string } }`
  - `type SubscriberInput = { email: string; sourcePath?: string }`
  - `type FieldValues = Record<string, FormDataEntryValue>`
  - `validateForm(form: FormName, fields: FieldValues): { ok: true; kind: 'submission'; data: SubmissionInput } | { ok: true; kind: 'subscriber'; data: SubscriberInput } | { ok: false; errors: Record<string, string> }`
  - `fieldsFromFormData(fd: FormData): FieldValues` (first value per key)

- [ ] **Step 1: Write the failing tests** in `tests/formsValidate.test.ts` (pure; no database):
  - `contact requires first_name, last_name, email and inquiry_type`: `validateForm('contact', {})` → `ok: false`, `Object.keys(errors).sort()` equals `['email', 'first_name', 'inquiry_type', 'last_name']`.
  - `contact joins the names and maps every field`: input `{ first_name: ' Ada ', last_name: 'Obi', email: 'ada@example.com', phone: '0803', company: 'Acme', inquiry_type: 'E-invoicing', subject: 'Hi', message: 'Help', source_path: '/contact', utm_source: 'li', utm_medium: 'cpc', utm_campaign: 'nrs' }` → `kind: 'submission'`, `data` deep-equals `{ form: 'contact', name: 'Ada Obi', email: 'ada@example.com', phone: '0803', company: 'Acme', inquiryType: 'E-invoicing', subject: 'Hi', message: 'Help', sourcePath: '/contact', utm: { source: 'li', medium: 'cpc', campaign: 'nrs' } }`.
  - `an inquiry type outside INQUIRY_TYPES is an error`: `inquiry_type: 'Bribes'` → `errors.inquiry_type` defined.
  - `e-invoicing requires name and email; turnover is optional`: `{ name: 'Ada', email: 'ada@example.com', turnover: '' }` → ok, `data.turnover` undefined, `data.form === 'e-invoicing'`.
  - `e-invoicing accepts every TURNOVERS value and rejects others`: each of `TURNOVERS` ok; `'Above ₦50 billion'` → `errors.turnover`.
  - `newsletter lowercases and trims the email`: `{ email: '  Foo@Example.COM ' }` → `kind: 'subscriber'`, `data.email === 'foo@example.com'`.
  - `email format is checked`: `'not-an-email'`, `'a@b'` → `errors.email`.
  - `lengths are capped`: name of 201 characters → `errors.name`; message of 5,001 → `errors.message`; message of 5,000 → ok.
  - `a File value is an error`: `email: new File(['x'], 'x.txt')` → `errors.email`.
  - `empty optional fields are left out`: contact with `phone: ''`, no utm → `data` has no `phone` key and no `utm` key.
  - `fieldsFromFormData keeps the first value of a repeated key`: FormData with `email` appended twice → `fields.email` is the first.

- [ ] **Step 2: Run them to verify they fail**

Run: `bun run test tests/formsValidate.test.ts`
Expected: FAIL, cannot resolve `@/cms/forms/validate`.

- [ ] **Step 3: Implement `cms/forms/options.ts` and `cms/forms/validate.ts`**

Caps: 200 characters for `first_name`, `last_name`, `name`, `email`, `phone`, `company`, `subject` and each `utm_*`; 5,000 for `message`; 500 for `source_path`. Email check: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (the one the page scripts use). Trim every string; an empty string after trimming is "absent". Error messages are short sentences (e.g. "Enter a valid email address."); tests check keys only.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `bun run test tests/formsValidate.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add cms/forms tests/formsValidate.test.ts
git commit -m "Validate form submissions against shared field options"
```

---

### Task 2: Collections, user visibility and migration

**Files:**
- Create: `cms/collections/Submissions.ts`, `cms/collections/Subscribers.ts`
- Modify: `cms/collections/Users.ts:41-45, 212` (read access)
- Modify: `payload.config.ts:31` (collections)
- Create: `migrations/<timestamp>_forms.ts` and `.json` (generated); Modify: `migrations/index.ts` (generated)
- Modify: `payload-types.ts` (generated)
- Test: `tests/formsAccess.test.ts`

**Interfaces:**
- Consumes: `INQUIRY_TYPES`, `TURNOVERS` (Task 1); `isAdmin`, `isEditorOrAdmin`, `hasRole` from `cms/access/roles.ts`.
- Produces: collection slugs `submissions` and `subscribers` with the field names in the spec's Data model (`form`, `name`, `email`, `phone`, `company`, `inquiryType`, `subject`, `message`, `turnover`, `sourcePath`, `utm.source|medium|campaign`, `status`, `owner`, `notes`; `subscribers.email`, `subscribers.sourcePath`). `status` options `new`, `contacted`, `closed`, default `new`.

- [ ] **Step 1: Write the failing tests** in `tests/formsAccess.test.ts` (pattern: `tests/access.test.ts`; `beforeEach` gets payload, `resetDb`, makes a writer, two editors and an admin, and creates one submission and one subscriber with `overrideAccess: true`):
  - `a writer cannot read submissions or subscribers`: `payload.find({ collection, overrideAccess: false, user: writer })` → throws `Forbidden` for both.
  - `an editor reads both lists`: `totalDocs === 1` for both.
  - `an editor updates status, owner and notes`: update with `{ status: 'contacted', owner: editor2.id, notes: 'Called' }` → saved values match.
  - `an editor cannot change what the visitor submitted`: update with `{ email: 'x@example.com', name: 'X' }` as editor → stored `email` and `name` unchanged.
  - `an editor cannot delete; an admin can`: editor delete throws `Forbidden`; admin delete succeeds.
  - `nobody creates through the API`: `payload.create({ collection: 'submissions', overrideAccess: false, user: admin, data: {...} })` throws `Forbidden`; same for `subscribers`.
  - `owner only accepts editors and admins`: update `owner: writer.id` as admin → throws `ValidationError`.
  - `subscribers.email is unique`: second create with the same email (`overrideAccess: true`) throws.
  - `an editor can read other editors and admins, not writers`: `payload.find({ collection: 'users', overrideAccess: false, user: editor })` → returned ids are exactly `{editor, editor2, admin}`.
  - `a writer still reads only themselves`: same query as writer → only `writer.id`.

- [ ] **Step 2: Run them to verify they fail**

Run: `bun run test tests/formsAccess.test.ts`
Expected: FAIL, unknown collection `submissions`.

- [ ] **Step 3: Implement the collections and register them**

- Both: `admin.group: 'Inbox'`, `admin.hidden: ({ user }) => !hasRole(user, 'editor', 'admin')`, `defaultSort: '-createdAt'`, access `{ read: isEditorOrAdmin, update: isEditorOrAdmin, delete: isAdmin, create: () => false }`.
- `submissions`: `useAsTitle: 'name'`, `defaultColumns: ['name', 'form', 'status', 'owner', 'createdAt']`. Submitted fields carry `access: { create: () => false, update: () => false }` and `admin.readOnly: true`. `status`, `owner` and `notes` sit in `admin.position: 'sidebar'`. `owner` is `relationship` to `users` with `filterOptions: { role: { in: ['editor', 'admin'] } }`.
- `subscribers`: `useAsTitle: 'email'`, `email` `unique: true`, `sourcePath` server-only.
- `payload.config.ts`: collections in the Global Constraints order.

- [ ] **Step 4: Widen user reads for editors in `cms/collections/Users.ts`**

Replace `read: adminOrSelf` with `readUsers`: admin → `true`; editor → `{ or: [{ id: { equals: user.id } }, { role: { in: ['editor', 'admin'] } }] }`; other signed-in users → `{ id: { equals: user.id } }`; anonymous → `false`. `update` stays `adminOrSelf`. Update the comment above it. (The access-link button and endpoint are already admin-only; leave them.)

- [ ] **Step 5: Run the new tests and the existing auth and access suites**

Run: `bun run test tests/formsAccess.test.ts tests/auth.test.ts tests/access.test.ts`
Expected: PASS.

- [ ] **Step 6: Generate types and the migration**

Run: `bun run generate:types && bun run payload migrate:create forms`
Expected: `payload-types.ts` gains `Submission` and `Subscriber`; a new `migrations/*_forms.ts` and `.json` and an entry in `migrations/index.ts`, ordered after `*_posts`. Read the migration: it creates the two tables and their enums only.

- [ ] **Step 7: Commit**

```bash
git add cms/collections payload.config.ts payload-types.ts migrations tests/formsAccess.test.ts
git commit -m "Add the submissions and subscribers collections"
```

---

### Task 3: Turnstile check, form handler and route

**Files:**
- Create: `cms/forms/turnstile.ts`, `cms/forms/handle.ts`
- Create: `app/(site)/forms/[form]/route.ts`
- Modify: `.env.example`, `Dockerfile:22-23`, `.do/app.yaml` (env block)
- Test: `tests/formsRoute.test.ts`

**Interfaces:**
- Consumes: `isFormName`, `validateForm`, `fieldsFromFormData` (Task 1); collections (Task 2).
- Produces:
  - `verifyTurnstile(args: { token: string; secret: string; remoteIP?: string; fetchImpl?: typeof fetch; timeoutMs?: number }): Promise<boolean>`: POSTs `secret`, `response`, `remoteip` as form data to `https://challenges.cloudflare.com/turnstile/v0/siteverify`; returns `json.success === true`; any throw, non-2xx or timeout (default 5000 ms, `AbortSignal.timeout`) returns `false`.
  - `type FormSettings = { production: boolean; allowedOrigin: string | null; turnstileSecret: string | null }`
  - `formSettingsFromEnv(env = process.env): FormSettings` (`production` from `NODE_ENV === 'production'`; `allowedOrigin` is `new URL(NEXT_PUBLIC_SERVER_URL).origin` or null; secret from `TURNSTILE_SECRET_KEY` or null)
  - `handleFormPost(request: Request, form: string, deps: { payload: Payload; settings: FormSettings; verify?: typeof verifyTurnstile }): Promise<Response>`
  - Route: `export async function POST(request: Request, { params }: { params: Promise<{ form: string }> })`, `export const dynamic = 'force-dynamic'`; gets payload with `getPayload({ config })` from `@payload-config`.

- [ ] **Step 1: Write the failing tests** in `tests/formsRoute.test.ts`. Helpers: `post(form, fields, { origin?, headers?, body? })` builds a `Request` to `http://localhost/forms/<form>` with a `FormData` body; `prod = { production: true, allowedOrigin: 'https://pronalytics.ng', turnstileSecret: 's' }`; `pass = async () => true`, `fail = async () => false`. `beforeEach` resets the database. Each test asserts status, `Cache-Control: no-store` and the JSON body:
  - `an unknown form is 404`.
  - `a JSON body is 415`.
  - `a body over 16 KB is 413, with or without Content-Length`: a 17,000-character `message`; then the same body sent as a `ReadableStream` with no `Content-Length` header.
  - `a foreign Origin in production is 403`; `a missing Origin in production is 403`; `any Origin passes outside production`.
  - `a filled honeypot answers 200 and saves nothing`: `website: 'x'` → `{ ok: true }`, `submissions` count 0, `verify` not called.
  - `a failed Turnstile check is 403 and saves nothing` → `{ ok: false, error: 'verification' }`.
  - `production without a Turnstile secret is 503 and saves nothing`.
  - `the token and the visitor's IP reach the verifier`: header `CF-Connecting-IP: 203.0.113.7`, field `cf-turnstile-response: tok` → `verify` called with `token: 'tok'`, `remoteIP: '203.0.113.7'`, `secret: 's'`.
  - `invalid fields are 400 with errors by input name` → `errors.email` present.
  - `a file part is 400`: `email` appended as a `Blob` with a filename.
  - `a valid contact submission is saved`: 200 `{ ok: true }`; the stored doc has `form: 'contact'`, `status: 'new'`, `sourcePath`, `utm.campaign`.
  - `a valid e-invoicing submission is saved` with `turnover: 'Not sure'`.
  - `a newsletter signup twice keeps one row`: `foo@example.com`, then ` Foo@Example.com ` → both 200, `subscribers` count 1.
  - `verifyTurnstile is false when fetch throws, answers non-2xx, or times out` (inject `fetchImpl`; for the timeout, a fetch that never resolves and `timeoutMs: 50`).
  - `verifyTurnstile is true only for success: true`.

- [ ] **Step 2: Run them to verify they fail**

Run: `bun run test tests/formsRoute.test.ts`
Expected: FAIL, cannot resolve `@/cms/forms/handle`.

- [ ] **Step 3: Implement `cms/forms/turnstile.ts` and `cms/forms/handle.ts`**

Order in `handleFormPost`, stopping at the first failure:
1. `isFormName(form)` else 404.
2. `Content-Type` starts with `multipart/form-data` or `application/x-www-form-urlencoded` else 415.
3. Read the body as an `ArrayBuffer` through the stream reader, aborting once more than 16,384 bytes have arrived (413). Parse it with `new Response(buffer, { headers: { 'Content-Type': contentType } }).formData()`; a parse error is 400.
4. In production, `request.headers.get('origin') === settings.allowedOrigin` else 403.
5. Non-empty `website` → 200 `{ ok: true }`.
6. In production with no secret → 503. With a secret, `verify({ token, secret, remoteIP })` false → 403 `{ ok: false, error: 'verification' }`. Outside production with no secret, skip the check.
7. `validateForm` → 400 `{ ok: false, errors }`.
8. Save with `overrideAccess: true`. For a subscriber, catch Payload's `ValidationError` on the unique `email` and answer 200 (covers the double signup and the race). Any other error: `payload.logger.error` and 500 `{ ok: false }`.

- [ ] **Step 4: Add the route** `app/(site)/forms/[form]/route.ts` as in Interfaces: it awaits `params`, gets the payload, and returns `handleFormPost(request, form, { payload, settings: formSettingsFromEnv() })`. No other methods are exported, so Next answers 405 to them.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `bun run test tests/formsRoute.test.ts`
Expected: PASS.

- [ ] **Step 6: Add the environment variables**
- Confirm Cloudflare's always-pass test keys on Cloudflare's Turnstile testing docs (expected: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`).
- `.env.example`: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` with those values and a comment that production uses the `pronalytics.ng` widget's keys.
- `Dockerfile`: `ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `ENV NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY` next to the `NEXT_PUBLIC_SERVER_URL` pair (Next inlines it at build time, and the `(site)` pages are prerendered).
- `.do/app.yaml`: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` with `scope: RUN_AND_BUILD_TIME` and a placeholder value, plus `TURNSTILE_SECRET_KEY` as a `type: SECRET`, `scope: RUN_TIME` entry, following the file's existing entries and comments.

- [ ] **Step 7: Commit**

```bash
git add cms/forms "app/(site)/forms" tests/formsRoute.test.ts .env.example Dockerfile .do/app.yaml
git commit -m "Accept form posts at /forms/[form] behind Turnstile and a honeypot"
```

---

### Task 4: "New submissions" dashboard panel

**Files:**
- Create: `cms/admin/NewSubmissions.tsx`
- Modify: `payload.config.ts:23` (`beforeDashboard`)
- Modify: `app/(payload)/admin/importMap.js` (generated)
- Test: `tests/formsDashboard.test.ts`

**Interfaces:**
- Consumes: `submissions` (Task 2).
- Produces: `countNewSubmissions(payload: Payload, user: User | null | undefined): Promise<number | null>`: `null` unless the user is an editor or admin, otherwise the count of `status: 'new'` read with `overrideAccess: false, user`. `NewSubmissions({ payload, user }: ServerProps)` renders nothing when that is `null`.

- [ ] **Step 1: Write the failing tests**: `null for a writer`; `counts only new submissions for an editor` (create two `new` and one `contacted` → `2`).

- [ ] **Step 2: Run them to verify they fail**

Run: `bun run test tests/formsDashboard.test.ts`
Expected: FAIL, cannot resolve `@/cms/admin/NewSubmissions`.

- [ ] **Step 3: Implement the panel** following `cms/admin/AwaitingReview.tsx` (same section and heading styling, `formatAdminURL`): heading "New submissions" with the count in parentheses, a line "Nothing new." when zero, and a link "View new submissions" to `/collections/submissions?where[status][equals]=new`. Register it after `AwaitingReview` in `beforeDashboard`.

- [ ] **Step 4: Run the tests, then regenerate the import map**

Run: `bun run test tests/formsDashboard.test.ts && bun run generate:importmap`
Expected: PASS; `importMap.js` gains `NewSubmissions`.

- [ ] **Step 5: Commit**

```bash
git add cms/admin/NewSubmissions.tsx payload.config.ts "app/(payload)/admin/importMap.js" tests/formsDashboard.test.ts
git commit -m "Show the count of new submissions on the admin dashboard"
```

---

### Task 5: Shared form guard and helper, wired to the contact form

**Files:**
- Create: `components/forms/FormGuard.tsx`, `components/forms/post-form.js`
- Modify: `app/(site)/contact/page.tsx:146-185`, `app/(site)/contact/page-script.js:21-54`
- Modify: `app/globals.css` (one shared visually-hidden rule for the honeypot, `px-` prefix)
- Test: `tests/postForm.test.ts`

**Interfaces:**
- Consumes: `INQUIRY_TYPES` (Task 1); the route (Task 3).
- Produces:
  - `FormGuard()` (client component, no props): renders `<input name="website" className="px-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />` and, when `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set, a `<div className="px-turnstile" data-widget-id=…>` in which it renders the widget explicitly. It loads `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` with `next/script`; in its `onReady` (and on mount when `window.turnstile` already exists) it calls `turnstile.render(div, { sitekey, appearance: 'interaction-only' })` once and stores the returned id in the div's `data-widget-id`. Explicit rendering is required because implicit rendering does not see widgets added after a client-side navigation.
  - `contextFields(href: string): [string, string][]`: `['source_path', pathname]` plus each present `utm_source`, `utm_medium`, `utm_campaign`.
  - `postForm(form: HTMLFormElement, url: string): Promise<{ ok: boolean; errors?: Record<string, string> }>`: `FormData(form)` plus `contextFields(location.href)`; `fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body })`; parses the JSON; a network error or unparseable reply resolves `{ ok: false }`. When not ok, calls `window.turnstile?.reset(id)` with the form's `.px-turnstile` `data-widget-id`.

- [ ] **Step 1: Write the failing tests** for `contextFields` in `tests/postForm.test.ts`: `'https://pronalytics.ng/nrs-e-invoicing?utm_source=li&utm_campaign=nrs&x=1'` → `[['source_path', '/nrs-e-invoicing'], ['utm_source', 'li'], ['utm_campaign', 'nrs']]`; no query string → only `source_path`.

- [ ] **Step 2: Run them to verify they fail**

Run: `bun run test tests/postForm.test.ts`
Expected: FAIL, cannot resolve `@/components/forms/post-form`.

- [ ] **Step 3: Implement `post-form.js` and `FormGuard.tsx`**, and add `.px-hp` (visually hidden: absolute, 1 px, clipped, no pointer events) to `app/globals.css`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `bun run test tests/postForm.test.ts`
Expected: PASS.

- [ ] **Step 5: Wire the contact form**
- `page.tsx`: render the `inquiry_type` options from `INQUIRY_TYPES` (keep the disabled "Select one" first option); put `<FormGuard />` inside `#contact-form`, before `.form-actions`.
- `page-script.js`: import `postForm`; replace `FORM_ENDPOINT` and the `fetch` with `const res = await postForm(form, '/forms/contact')`. If `res.ok`, hide the form and show `.form-done` as now. If `res.errors`, add `.invalid` to `form.querySelector('[name="<key>"]').closest('.field')` for each key, focus the first, and show `.form-error` with its existing text. Otherwise show the existing "Something went wrong..." error and restore the button. Keep the file's formatting.

- [ ] **Step 6: Check it by hand**

Run: `bun run dev`, open `http://localhost:3000/contact`, submit an empty form (client errors as before), then a valid one.
Expected: the "sent" panel; the submission appears in `/admin/collections/submissions` with `sourcePath: '/contact'`. Submitting with `?utm_campaign=test` in the URL stores `utm.campaign`.

- [ ] **Step 7: Commit**

```bash
git add components/forms "app/(site)/contact" app/globals.css tests/postForm.test.ts
git commit -m "Send the contact form to the CMS"
```

---

### Task 6: E-invoicing lead form

**Files:**
- Modify: `app/(landing)/nrs-e-invoicing/fx.tsx:43-49` (`LeadForm`), `:52` (`TurnoverSelect` stays; options come from the page)
- Modify: `app/(landing)/nrs-e-invoicing/page.tsx:208-238`
- Modify: `app/(landing)/nrs-e-invoicing/landing.css`

**Interfaces:**
- Consumes: `postForm`, `FormGuard` (Task 5); `TURNOVERS` (Task 1).
- Produces (in `fx.tsx`):
  - `LeadForm({ children, sent }: { children: ReactNode; sent: ReactNode })`: owns state `'idle' | 'sending' | 'sent' | 'error'` in a context; `onSubmit` prevents the default and calls `postForm(e.currentTarget, '/forms/e-invoicing')`. When `'sent'`, it renders `sent` in place of `children`.
  - `LeadFormSubmit({ children }: { children: ReactNode })`: the submit button (`className="lp-btn lp-btn-ink lp-btn-block"`), `disabled` while sending.
  - `LeadFormError()`: `<p className="lp-form-error" role="alert">` with the Global Constraints error copy when the state is `'error'`, nothing otherwise.

- [ ] **Step 1: Update `fx.tsx`** with the three components above.

- [ ] **Step 2: Update `page.tsx`**: pass `options={[...TURNOVERS]}` to `TurnoverSelect`; put `<FormGuard />` in the fields; put `<LeadFormError />` directly above the submit button, which becomes `<LeadFormSubmit>`; pass `sent={<div className="lp-form-sent" role="status"><h2>…</h2><p>…</p></div>}` using the Global Constraints success copy (heading "Thank you.", paragraph "Our team will be in touch shortly to talk through your compliance status."). The browser's required checks stay (no `noValidate`).

- [ ] **Step 3: Style** `.lp-form-error` and `.lp-form-sent` in `landing.css` with the shared tokens from `app/globals.css` (no new tokens).

- [ ] **Step 4: Check it by hand**

Run: `bun run dev`, open `http://localhost:3000/nrs-e-invoicing`, submit without and with a turnover; then stop the dev database container briefly (or point the form at `/forms/nope`) to see the error state, and restore.
Expected: the button disables while sending; the thank-you panel replaces the form; both submissions appear with `form: 'e-invoicing'` (the first with no turnover); the error message appears above the button and a retry works.

- [ ] **Step 5: Run the build as the type check**

Run: `bun run build`
Expected: succeeds.

- [ ] **Step 6: Commit**

```bash
git add "app/(landing)/nrs-e-invoicing"
git commit -m "Send the e-invoicing lead form to the CMS"
```

---

### Task 7: Newsletter signup

**Files:**
- Modify: `components/blog/Newsletter.tsx`
- Modify: `app/(site)/blog/page-script.js:16-21`, `app/(site)/blog/[slug]/page-script.js:8-13`

**Interfaces:**
- Consumes: `postForm`, `FormGuard` (Task 5).

- [ ] **Step 1: Update `Newsletter.tsx`**: `name="email"` on `#nl-email`; `<FormGuard />` inside `#nl-form`; the `#nl-note` text becomes the Global Constraints newsletter note.

- [ ] **Step 2: Update both page scripts** identically: after the existing format check, disable the submit button and `await postForm(nf, '/forms/newsletter')`. On ok, hide the form and show `#nl-done` as now. Otherwise set `nn.textContent = 'Something went wrong. Please try again.'`, `nn.className = 'err'`, and re-enable the button. Make the handler `async`; keep each file's formatting.

- [ ] **Step 3: Check it by hand**

Run: `bun run dev`; subscribe on `/blog`, then with the same address in different case on an article page.
Expected: "You are subscribed." both times; one row in `/admin/collections/subscribers`.

- [ ] **Step 4: Commit**

```bash
git add components/blog/Newsletter.tsx "app/(site)/blog/page-script.js" "app/(site)/blog/[slug]/page-script.js"
git commit -m "Save newsletter signups as subscribers"
```

---

### Task 8: Docs and whole-branch verification

**Files:**
- Modify: `CLAUDE.md` ("Forms" section; the CMS `cms/` list gains `forms/`; Auth notes that editors can read editors' and admins' records)
- Modify: `docs/deploy/blog-cms.md` (secrets table and a Turnstile step)

- [ ] **Step 1: Rewrite CLAUDE.md's "Forms" section**: the three forms post through `components/forms/post-form.js` to `POST /forms/[form]` (`app/(site)/forms/[form]/route.ts`, logic in `cms/forms/`), which is outside the Cloudflare Access matcher; the check order; Turnstile keys (test keys in dev; the site key is build-time); the honeypot; the `submissions` and `subscribers` collections and who can see them; options shared from `cms/forms/options.ts`.

- [ ] **Step 2: Update `docs/deploy/blog-cms.md`**: add both variables to the secrets table; add a step to create a Turnstile widget for `pronalytics.ng` (Cloudflare dashboard, Turnstile, managed mode) and set the keys; note that changing the site key needs a rebuild. Add the privacy-notice blocker from the spec's open items to the doc's open items.

- [ ] **Step 3: Check the migration on a throwaway database**

Run:
```bash
docker exec postgres createdb -U postgres pronalytics_cms_scratch
DATABASE_URL=postgres://postgres:<local password>@localhost:5432/pronalytics_cms_scratch NODE_ENV=production bun run migrate
docker exec postgres dropdb -U postgres pronalytics_cms_scratch
```
Expected: every migration applies, `*_forms` last; no errors.

- [ ] **Step 4: Run everything**

Run: `bun run test && bun run build`
Expected: all suites pass; the build succeeds.

- [ ] **Step 5: Commit**

```bash
git add CLAUDE.md docs/deploy/blog-cms.md
git commit -m "Document the form submissions flow and its Turnstile setup"
```
