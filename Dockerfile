# Match the builder and runtime libc for native Node dependencies.
FROM node:22.23.5-alpine3.24@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS base
RUN apk upgrade --no-cache
RUN apk add --no-cache python3 ca-certificates

FROM base AS build
WORKDIR /app
RUN apk add --no-cache build-base linux-headers
RUN npm install --global npm@11.19.1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM base AS python-deps
RUN apk add --no-cache py3-pip
COPY requirements.txt /tmp/requirements.txt
RUN python3 -m venv --without-pip /opt/venv && python3 -m pip --python /opt/venv/bin/python install --no-cache-dir --require-hashes --only-binary=:all: -r /tmp/requirements.txt

FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PATH="/opt/venv/bin:$PATH"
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
