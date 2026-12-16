#!/bin/sh
set -eu

mkdir -p drizzle data logs

if [ ! -f "${PSD_SEED_PATH:-data/seed/initial_announcements.json}" ]; then
  echo 'Private announcement seed required (PSD_SEED_PATH)' >&2
  exit 1
fi
node scripts/migrate.mjs
python3 scripts/seed_initial_data.py --if-empty
python3 scripts/seed_geocode_cache.py

exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
