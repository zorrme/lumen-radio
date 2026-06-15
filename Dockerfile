# syntax=docker/dockerfile:1

ARG NODE_VERSION=24-alpine

# ---- base: shared setup, pnpm via corepack ----
FROM node:${NODE_VERSION} AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Mark this as a CI/non-interactive environment so pnpm never prompts
# (e.g. the confirmModulesPurge confirmation, which hangs a Docker build).
ENV CI=true
# corepack reads the "packageManager" field in package.json to pin pnpm.
RUN corepack enable

# ---- deps: install all dependencies (used by dev, build, and prod) ----
FROM base AS deps
# Toolchain for any native module without a prebuilt binary (better-sqlite3,
# unrs-resolver). Only needed in this build stage; never in the final image.
RUN apk add --no-cache python3 make g++
# pnpm-workspace.yaml carries onlyBuiltDependencies (the build-script
# allowlist) and must be present or pnpm ignores it and frozen-install fails.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---- dev: hot-reloading dev server (target for docker-compose.yml) ----
FROM base AS dev
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
# Bind to 0.0.0.0 so the published port reaches the server from the host.
CMD ["pnpm", "exec", "next", "dev", "-H", "0.0.0.0", "-p", "3000"]

# ---- builder: produce the standalone production build ----
FROM base AS builder
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# ---- runner: minimal production runtime ----
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# Standalone output bundles only the files the server needs to run.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
