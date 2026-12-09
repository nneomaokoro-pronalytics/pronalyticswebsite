# Blog CMS: deployment runbook

This sets up the Payload CMS behind `/blog` and `/admin` on DigitalOcean App Platform, with Postgres on an existing Droplet, images on Cloudflare R2 and Cloudflare in front. Nothing here has been deployed yet. Do the numbered steps in order; each one needs the one before it.

Placeholders in angle brackets (`<...>`) are values you pick or look up.

## Secrets and settings

Set these once at app level in the App Platform console (Settings, then App-Level Environment Variables). `.do/app.yaml` declares them there, so the `web` service and the `migrate` pre-deploy job both get them; do not set them on a single component. Only the names are in git. Generate random values with `openssl rand -base64 48`.

| Variable | What it is | How to get it |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | `postgres://pronalytics_cms:<password>@<droplet-private-ip>:5432/pronalytics_cms` (step 1). URL-encode the password if it has symbols; `openssl rand -hex 24` avoids that. |
| `PAYLOAD_SECRET` | Signs login tokens | `openssl rand -base64 48`. Changing it logs everyone out. |
| `PREVIEW_SECRET` | Authorises draft preview links | `openssl rand -base64 48` |
| `CRON_SECRET` | Bearer token for the scheduled-jobs runner | `openssl rand -base64 48`. Scheduled publishing does not run while it is unset. |
| `R2_BUCKET` | Bucket name | `pronalytics-media` |
| `R2_ENDPOINT` | S3 endpoint | `https://<cloudflare-account-id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 API token | Step 2 |
| `R2_PUBLIC_URL` | Where images are served from | `https://media.pronalytics.ng` (no trailing slash) |
| `NEXT_PUBLIC_SERVER_URL` | The site's public origin | `https://pronalytics.ng`. Not secret. |

Notes:

- **`NEXT_PUBLIC_SERVER_URL` is required in production.** `payload.config.ts` only sets Payload's `csrf` and `cors` allow-lists when it is set. Without it, cookie-authenticated requests are accepted from any Origin. It is also the base of the invite and reset links and of the admin's preview links.
- Next inlines `NEXT_PUBLIC_*` values at build time, so the spec gives this variable the scope `RUN_AND_BUILD_TIME` and the Dockerfile accepts it as a build argument. At the moment nothing in client-side code reads it (it is used by server-side config only), so the build-time copy is a safeguard rather than a requirement.
- If any `R2_*` variable is missing, uploads silently go to the container's local disk and are lost on the next deploy. Check all five.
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

1. Fill in the placeholders in `.do/app.yaml`: `region` (must match the Droplet), `vpc.id` (`doctl vpcs list`), the GitHub `repo` and the production `branch`.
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
   - The public site does not call `/api`, so readers are unaffected. Scheduled publishing calls `http://127.0.0.1:<PORT>/api/payload-jobs/run` from inside the container and never passes through Cloudflare.
   - Zero Trust is free up to 50 users but asks for a payment card at signup.

## 5. Switch-over checklist and rollback

First deploy checklist:

- [ ] Droplet database, role, `pg_hba.conf` line, firewall rule and backup done (step 1)
- [ ] R2 bucket, custom domain and token done (step 2)
- [ ] All secrets set; `NEXT_PUBLIC_SERVER_URL` set
- [ ] `migrate` job succeeded; the log shows all four migrations applied
- [ ] First admin created and able to sign in
- [ ] Cloudflare cache rule, rate limit and Access app in place

Keep the current host serving `pronalytics.ng` until the new one is checked, using its `*.ondigitalocean.app` URL (or a temporary hostname):

- [ ] `/` loads with header, footer and styles
- [ ] `/blog` loads (it shows the seeded categories; the post grid is empty until something is published)
- [ ] `/admin` redirects to the login (after the Access PIN) and an admin can sign in
- [ ] Publish a test post, confirm `/blog` and `/blog/<slug>` show it within seconds, then unpublish it
- [ ] Schedule a post two minutes ahead and confirm it goes live (this proves the jobs pinger works; look for `[jobs]` warnings in the logs if not)
- [ ] Upload an image and confirm its URL starts with `https://media.pronalytics.ng/`
- [ ] `/sitemap.xml`, `/robots.txt` and `/blog/rss.xml` respond
- [ ] The old URLs still redirect (`/about.html`, `/news`)

Then switch DNS. Lower the record's TTL a day beforehand.

**Rollback:** point DNS back at the old host (this is why it stays up). To roll back a bad deploy on App Platform, use Deployments, then "Roll back to this deployment"; migrations are not reversed automatically. If a migration was the problem, restore the database from backup or run `npx payload migrate:down` from the console, after checking what it does.

## 6. Day-to-day

Admin work is in `/admin`. Roles: `writer`, `editor`, `admin`.

- **Invite someone:** an admin creates the user (email ending `@pronalytics.ng`, name, role), then clicks **Copy invite link** in the user's sidebar and sends it. The link expires after 48 hours; generating a new one replaces the old one.
- **Reset a password:** the same button, labelled **Copy reset link** once the person has signed in. Nobody sets another person's password.
- **Deactivate someone:** an admin unticks `active`. Open sessions end and the user cannot sign in again. Their posts stay. The last active admin cannot be demoted, deactivated or deleted.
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
