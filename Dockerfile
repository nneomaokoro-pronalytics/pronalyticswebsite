# syntax=docker/dockerfile:1
# Image for DigitalOcean App Platform. Bun installs the dependencies; Next and Payload run under Node.

FROM node:24-slim AS base
RUN npm i -g bun@1.4.5
WORKDIR /app

# All dependencies, for the build.
FROM base AS deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Production dependencies only, for the runner: `payload migrate` and `payload run` load payload.config.ts at
# run time, so the runner needs the real packages (payload, tsx, the db adapter), not only the traced standalone set.
FROM base AS prod-deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM base AS build
ENV NEXT_TELEMETRY_DISABLED=1
# Inlined into client bundles at build time if anything reads it there (App Platform passes it as a build-time variable).
ARG NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
# The Turnstile widget's public site key, inlined into the prerendered (site) pages (also a build-time variable).
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# No database is read at build time, so no DATABASE_URL is needed here.
RUN bun run build

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0

# Production node_modules first, then the standalone server on top of it.
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# What `payload migrate` and `payload run scripts/create-admin.ts` need: the config, its imports and the migrations.
COPY --from=build --chown=node:node /app/package.json /app/tsconfig.json /app/payload.config.ts /app/payload-types.ts ./
COPY --from=build --chown=node:node /app/cms ./cms
COPY --from=build --chown=node:node /app/migrations ./migrations
COPY --from=build --chown=node:node /app/scripts ./scripts
# The previous CMS's export, read once by `npm run cms:import-legacy`. Remove with the script after the import.
COPY --from=build --chown=node:node /app/existing-blogs ./existing-blogs
# Uploads go here when R2 isn't configured. WORKDIR made /app as root, so the node user can't create it at run time.
RUN mkdir -p /app/media && chown node:node /app/media

USER node
EXPOSE 8080
CMD ["node", "server.js"]
