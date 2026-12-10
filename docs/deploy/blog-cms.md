# Blog CMS: deployment runbook

This sets up the Payload CMS behind `/blog` and `/admin` on DigitalOcean App Platform, with Postgres on an existing Droplet, images on Cloudflare R2 and Cloudflare in front. Nothing here has been deployed yet. Do the numbered steps in order; each one needs the one before it.

Placeholders in angle brackets (`<...>`) are values you pick or look up.

## Secrets and settings

Set these once at app level in the App Platform console (Settings, then App-Level Environment Variables). `.do/app.yaml` declares them there, so the `web` service and the `migrate` pre-deploy job both get them; do not set them on a single component. Only the names are in git. Generate random values with `openssl rand -base64 48`.

| Variable | What it is | How to get it |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | `postgres://pronalytics_cms:<password>@<droplet-private-ip>:5432/pronalytics_cms` (step 1). URL-encode the password if it has symbols; `openssl rand -hex 24` avoids that. |
| `PAYLOAD_SECRET` | Signs login tokens | `openssl rand -base64 48`. Changing it logs everyone out. |
| `CRON_SECRET` | Bearer token for the scheduled-jobs runner | `openssl rand -base64 48`. Scheduled publishing does not run while it is unset. |
| `R2_BUCKET` | Bucket name | `pronalytics-media` |
| `R2_ENDPOINT` | S3 endpoint | `https://<cloudflare-account-id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 API token | Step 2 |
| `R2_PUBLIC_URL` | Where images are served from | `https://media.pronalytics.ng` (no trailing slash) |
| `NEXT_PUBLIC_SERVER_URL` | The site's public origin | `https://pronalytics.ng`. Not secret. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key of the Turnstile widget | Step 4.5. Not secret. Inlined at build time (`RUN_AND_BUILD_TIME`), so changing it needs a rebuild and redeploy. |
| `TURNSTILE_SECRET_KEY` | Secret key of the same widget | Step 4.5. Secret, read at run time. In production the form endpoint answers 503 without it. |
| `CF_ACCESS_TEAM_DOMAIN` | The Zero Trust team domain | `<team>.cloudflareaccess.com`: Zero Trust, Settings (team name and domain). Not secret; a placeholder in `.do/app.yaml`. |
| `CF_ACCESS_AUD` | The Access application's Audience tag | Step 4.4: Zero Trust, Access, Applications, the CMS application, Configure, Overview, "Application Audience (AUD) Tag". Not secret; a placeholder in `.do/app.yaml`. |

Notes:

- **`NEXT_PUBLIC_SERVER_URL` is required in production.** `payload.config.ts` only sets Payload's `csrf` and `cors` allow-lists when it is set. Without it, cookie-authenticated requests are accepted from any Origin. It is also the base of the invite and reset links and of the admin's preview links.
- Next inlines `NEXT_PUBLIC_*` values at build time, so the spec gives this variable the scope `RUN_AND_BUILD_TIME` and the Dockerfile accepts it as a build argument. At the moment nothing in client-side code reads it (it is used by server-side config only), so the build-time copy is a safeguard rather than a requirement.
- If any `R2_*` variable is missing, uploads silently go to the container's local disk and are lost on the next deploy. Check all five.
- **Cloudflare Access is enforced by the app, not only by Cloudflare.** In production, `proxy.ts` refuses every `/admin*` and `/api*` request that lacks a valid Access token (the `Cf-Access-Jwt-Assertion` header Cloudflare adds), so the second factor can't be skipped by calling the app's `*.ondigitalocean.app` hostname directly. Without `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`, `/admin` and `/api` answer 503 and the log says why; with wrong values they answer 403. Exempt: `/api/payload-jobs/run` (the jobs pinger, which checks its own bearer) and `GET /api/media/file/*` (images, when R2 is off). Set both values before the first deploy (create the Access application first: step 4.4 works before DNS points at the app). If Access can't be set up yet, add `CF_ACCESS_ENFORCE=off` at app level, and remove it as soon as Access is in place; while it is set, the admin is protected by passwords alone.
- `JOBS_RUNNER=off` turns off the scheduled-jobs pinger in an instance. Keep `instance_count: 1`; if you ever run two, set it to `off` on all but one.
- Never put real values in `.do/app.yaml` or in git.

## 1. Droplet Postgres

On the Droplet that already runs Postgres, as the `postgres` user (`sudo -u postgres psql`):

```sql
CREATE ROLE pronalytics_cms LOGIN PASSWORD '<generated password>';
CREATE DATABASE pronalytics_cms OWNER pronalytics_cms;
REVOKE ALL ON DATABASE pronalytics_cms FROM PUBLIC;
```

Then:

1. **`pg_hba.conf`:** add one line for the VPC only, above any broader rule, and reload (`SELECT pg_reload_conf();`):

   ```
   host  pronalytics_cms  pronalytics_cms  <VPC-CIDR>  scram-sha-256
   ```

   `listen_addresses` must include the Droplet's private IP. Do not add a rule for `0.0.0.0/0`.
2. **Firewall:** in the DigitalOcean cloud firewall (and `ufw`, if used), allow TCP 5432 from the VPC CIDR only. Confirm 5432 is not reachable from the public IP.
3. **Backups:** confirm the existing backup routine covers the new database. If it dumps named databases, add `pronalytics_cms`. Take a test restore before launch.

## 2. Cloudflare R2

1. Create the bucket `pronalytics-media`.
2. Connect the custom domain `media.pronalytics.ng` to the bucket (bucket Settings, Custom Domains). This is what makes images public; do not enable the `r2.dev` URL.
3. Create an API token scoped to that bucket only, with Object Read & Write. Keep the access key id and secret for step 3.

## 3. App Platform

1. Fill in the placeholders in `.do/app.yaml`: `region` (must match the Droplet), `vpc.id` (`doctl vpcs list`), the GitHub `repo`, the production `branch`, `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` (from step 4.4; see the notes above if Access isn't ready), and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (the widget's site key, from step 4.5).
2. Create the app: `doctl apps create --spec .do/app.yaml` (or from the console, importing the spec). Creating it starts a first deploy straight away, and the secrets are still empty, so **that first deploy will fail** at the `migrate` job (no `DATABASE_URL`). Expect this. If the console lets you enter the secrets before the first deploy starts, do that instead.
3. Set every secret from the table above, at app level. Check `DATABASE_URL` reaches the Droplet's private IP.
4. Redeploy (Actions, Force Rebuild and Deploy) if step 2's deploy failed. On every deploy the `migrate` job (`npx payload migrate`) runs first and must succeed; the `web` service starts after it. The health check is `/`.
5. Create the first admin. From the `web` component's Console tab:

   ```bash
   npm run cms:create-admin -- <email> "<name>"
   ```

   It prints a one-time invite link. Send it to that person through any channel; they open it, set their own password (at least 12 characters) and land in the admin. The command refuses to run once any admin exists. The link is valid for 48 hours; if it lapses, an admin can issue a new one from `/admin` (or, if nobody can sign in yet, delete the unused user row and run the command again).

## 4. Cloudflare

1. **DNS:** point `pronalytics.ng` (and `www`, if used) at the App Platform default domain (`<app>.ondigitalocean.app`) as a proxied (orange cloud) CNAME. Add `pronalytics.ng` as a custom domain on the app. SSL/TLS mode: **Full (strict)**.
2. **Cache rule:** bypass cache when the path starts with `/admin` or `/api`, or when the request has the `__prerender_bypass` cookie (draft preview).
3. **Rate limit:** a rule on `POST /api/users/login`: 10 requests per minute per IP, then block.
4. **Access (second factor):** Zero Trust, Access, Applications, add a self-hosted application covering `pronalytics.ng/admin*` and `pronalytics.ng/api*`.
   - Policy: Allow, include "Emails ending in `@pronalytics.ng`".
   - Login method: One-time PIN (no email provider needed).
   - Session duration: 24 hours.
   - The public site does not call `/api`, so readers are unaffected. Scheduled publishing calls `http://127.0.0.1:<PORT>/api/payload-jobs/run` from inside the container and never passes through Cloudflare; the app exempts that path from its Access check.
   - Copy the application's AUD tag (Configure, Overview, "Application Audience (AUD) Tag") into `CF_ACCESS_AUD`, and the team domain into `CF_ACCESS_TEAM_DOMAIN`. The app checks every `/admin*` and `/api*` request's Access token against them, so this application must keep covering both paths.
   - Zero Trust is free up to 50 users but asks for a payment card at signup.
5. **Turnstile (form spam check):** in the Cloudflare dashboard, Turnstile, add a widget for the hostname `pronalytics.ng`, mode Managed. Copy its site key into `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its secret key into `TURNSTILE_SECRET_KEY`. The site key is built into the pages, so after changing it redeploy with a rebuild (Force Rebuild and Deploy). The forms post to `/forms/*`, which Cloudflare Access does not cover. If spam still gets through, add a WAF rate-limiting rule on `/forms/*`. The form endpoint logs each refusal without the visitor's data: a missing `TURNSTILE_SECRET_KEY` (error), a rejected secret key or an unreachable siteverify (warn), a foreign `Origin` with the expected one (warn), and honeypot hits (info; many from real visitors would mean a password manager is filling the hidden field).

## 5. Switch-over checklist and rollback

First deploy checklist:

- [ ] Droplet database, role, `pg_hba.conf` line, firewall rule and backup done (step 1)
- [ ] R2 bucket, custom domain and token done (step 2)
- [ ] All secrets set; `NEXT_PUBLIC_SERVER_URL`, `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` set (or `CF_ACCESS_ENFORCE=off` while Access isn't ready)
- [ ] `migrate` job succeeded; the log shows every migration applied, the forms migration last
- [ ] First admin created and able to sign in
- [ ] Cloudflare cache rule, rate limit and Access app in place
- [ ] Turnstile widget created and both keys set (step 4.5)

Keep the current host serving `pronalytics.ng` until the new one is checked, using its `*.ondigitalocean.app` URL. That hostname doesn't pass through Cloudflare, so it reaches the public pages only: `/admin` and `/api` answer 403 there (503 if the Access settings are missing), which is the Access check working.

- [ ] `/` loads with header, footer and styles
- [ ] `/blog` loads (the post grid is empty until something is published)
- [ ] `/sitemap.xml`, `/robots.txt` and `/blog/rss.xml` respond
- [ ] The old URLs still redirect (`/about.html`, `/news`)
- [ ] `/admin` answers 403 on this hostname (unless `CF_ACCESS_ENFORCE=off` is set)

Then switch DNS. Lower the record's TTL a day beforehand. Right after the switch, through `https://pronalytics.ng`:

- [ ] `/admin` asks for the Access PIN, then shows the login, and an admin can sign in
- [ ] Publish a test post, confirm `/blog` and `/blog/<slug>` show it within seconds, then unpublish it
- [ ] Schedule a post two minutes ahead and confirm it goes live (this proves the jobs pinger works; look for `[jobs]` warnings in the logs if not)
- [ ] Upload an image and confirm its URL starts with `https://media.pronalytics.ng/`
- [ ] Send a test submission of each form (contact, the e-invoicing lead form, the blog newsletter) and confirm each shows up under Inbox in `/admin`. This can't pass before the switch: on the `*.ondigitalocean.app` hostname the Origin check refuses the post and the Turnstile widget is bound to `pronalytics.ng`. If one fails, the runtime log says why (`Form post refused: ...` or `Turnstile ...`)
- [ ] If `CF_ACCESS_ENFORCE=off` was set, remove it now that Access works, and confirm `/admin` on the `*.ondigitalocean.app` hostname answers 403

**Rollback:** point DNS back at the old host (this is why it stays up). To roll back a bad deploy on App Platform, use Deployments, then "Roll back to this deployment"; migrations are not reversed automatically. If a migration was the problem, restore the database from backup or run `npx payload migrate:down` from the console, after checking what it does.

## 6. Day-to-day

Admin work is in `/admin`. Roles: `writer`, `editor`, `admin`.

- **Invite someone:** an admin creates the user (email ending `@pronalytics.ng`, name, role), then clicks **Copy invite link** in the user's sidebar and sends it. The link expires after 48 hours; generating a new one replaces the old one.
- **Reset a password:** the same button, labelled **Copy reset link** once the person has signed in. Nobody sets another person's password.
- **Deactivate someone:** an admin unticks `active`. Open sessions end and the user cannot sign in again. Their posts stay. The last active admin cannot be demoted, deactivated or deleted.
- **Deactivating an editor does not cancel their scheduled publishes.** A publish they scheduled still runs at its time (the post was approved while they were active). To stop one, an admin opens the post, clicks the arrow beside **Publish**, chooses **Schedule Publish** and deletes the entry under *Upcoming events*. The admin has no list of every scheduled job, so check each post the editor scheduled.
- **Locked out:** five failed logins lock the account for 15 minutes.
- **Who can publish:** editors and admins only. Writers save drafts and submit for review; an editor publishes, unpublishes or schedules. A writer's edit to a post with a scheduled publish cancels the schedule and puts the post back in review.

## Open items for the company

These are decisions or facts the code cannot settle:

1. Where the site is hosted today (decides the DNS switch-over plan).
2. The Droplet's region (App Platform must match it; ATL is not supported for VPC egress).
3. Whether the Postgres backups cover the new database.
4. The production branch: `staging` is the PR base, so is there a `main` that deploys?
5. Setting up Cloudflare Zero Trust on the Free plan, including the payment-card step.
6. Who the first one or two admins are.
7. **Privacy notice (blocker before go-live).** The "Privacy policy" links in `components/Footer.tsx` and on the landing page point to `#`, and the forms now collect personal data. Whoever owns NDPA compliance needs to publish a privacy notice and the links must point to it.
8. How long submissions and subscribers are kept (the retention period).
