# Keep the verified native Node build base; use a newer glibc-compatible runtime.
FROM node:22-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS build

WORKDIR /app
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends build-essential python3 python3-pip && rm -rf /var/lib/apt/lists/*
RUN npm install --global npm@11.19.1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Exact release candidate; lock the verified runtime digest after CI resolves it.
FROM node:22.23.5-trixie-slim AS python-deps
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get upgrade -y && apt-get install -y --no-install-recommends python3 python3-venv && rm -rf /var/lib/apt/lists/*
COPY requirements.txt /tmp/requirements.txt
RUN python3 -m venv /opt/venv && /opt/venv/bin/python -m pip install --no-cache-dir --require-hashes -r /tmp/requirements.txt && /opt/venv/bin/python -m pip uninstall -y pip setuptools wheel

FROM node:22.23.5-trixie-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production DEBIAN_FRONTEND=noninteractive
ENV PATH="/opt/venv/bin:$PATH"
RUN apt-get update && apt-get upgrade -y && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
COPY --from=python-deps /opt/venv /opt/venv
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --chown=node:node package.json next.config.ts ./
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node drizzle/migrations ./drizzle/migrations
COPY --chown=node:node data/seed/announcement_reviews.json data/seed/geocoded_locations.json ./data/seed/
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn* /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
RUN mkdir -p /app/drizzle /app/data /app/logs && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["sh","scripts/start-render.sh"]
