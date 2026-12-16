# Taipei Repeat DUI / Drug-Impaired / Test-Refusal Education Dashboard

A bilingual public-safety education dashboard built from Taipei City Government public PDF announcements. The project helps students and educators explore repeat drunk-driving, drug-impaired driving, and test-refusal announcement data through summaries, filters, tables, and grouped location maps.

Live demo:

https://publicsafetydashboard.onrender.com

Primary public source:

https://dot.gov.taipei/News.aspx?n=8E3A7133A22A0C79&sms=97D77E8D19D60170

Traditional Chinese README:

[README.zh-TW.md](./README.zh-TW.md)

## What This Project Does

- Imports Taipei DOT public announcement PDFs from a crawler, PDF URL, or local PDF upload.
- Parses repeat-offender table rows into a local SQLite database.
- Shows total records, imported announcements, repeat-count distribution, violation-type distribution, and frequent locations.
- Shows data freshness and parser rows needing review.
- Supports filters for violation type, repeat count, date range, and location keyword.
- Exports filtered repeat-count/type aggregate groups as CSV.
- Provides a bilingual Traditional Chinese / English frontend.
- Shows a map by grouped location, not by individual person.
- Uses cached geocoding only; the dashboard never geocodes on page load.
- Provides admin maintenance tools for import logs, review rows, and reversible source/record hiding.

## Public-Safety And Privacy Notice

This project intentionally avoids turning public records into a people-search product:

- No enrichment from other sources.
- No social-media scraping.
- No face recognition.
- Photos are not displayed by default.
- Geocoding sends only location text, never names or violation facts.
- Map points are grouped by location.
- Public table and CSV expose grouped counts, not personal names, precise dates, raw facts or individual citations. Review-required rows and unapproved sources are quarantined.

## Quick Start

```bash
npm ci
python3 -m pip install --require-hashes -r requirements-dev.txt
npm run db:migrate
npm run seed:initial
npm run dev
```

Open:

```text
http://localhost:3000
```

Admin page:

```text
http://localhost:3000/admin
```

Set a non-default admin token before using import actions:

```bash
ADMIN_TOKEN="<strong-secret>"
```

## Data Import

Seed bundled starter records from 94 matching public Taipei DOT announcements from the PageSize=105 listing, current through 115.08.26 (2026-08-26):

```bash
npm run seed:initial
```

Crawl Taipei DOT source pages:

```bash
python3 scripts/crawl_sources.py
```

Import one PDF URL:

```bash
python3 scripts/import_pdf.py --url "<PDF_URL>"
```

Import one local PDF:

```bash
python3 scripts/import_pdf.py --file ./path/to/file.pdf
```

## Map Coordinates

The original starter dataset has coordinates for 412 of 490 unique locations, so the deployed demo map can render grouped location circles without calling Nominatim from Render. The remaining 78 locations are mostly complex road/intersection/freeway strings that Nominatim did not resolve. Their `not_found` status is cached to prevent routine retries; use `--retry-not-found` for a deliberate manual retry after reviewing the location text.

The map uses cached coordinates in `geocoded_locations`. Imported PDF records do not automatically have latitude/longitude.

Local geocoding (sequential and cached; public Nominatim scheduled requests use a 16-second delay):

```bash
python3 scripts/geocode_locations.py --limit 5 --delay 16
```

For Render free deployments, prefer local geocoding and export the cache:

```bash
npm run export:geocode
git add data/seed/geocoded_locations.json
git commit -m "Seed geocoded map locations"
git push
```

Render startup imports that cache automatically through `scripts/seed_geocode_cache.py`, avoiding Nominatim calls from Render shared IPs for the bundled starter map.

The monthly GitHub Actions refresh validates a temporary candidate without publishing raw records or pushing main. Private seed storage and a reviewed minimized update are required; map failures do not hold back valid announcement parsing. See [operations](docs/operations.md) for the schedule and configuration.

## Tech Stack

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Backend/API: Next.js Route Handlers.
- Database: SQLite with Drizzle migrations.
- Ingestion: Python scripts using `pdfplumber` plus text fallback.
- Map: Leaflet, React Leaflet, OpenStreetMap tiles.
- Testing: Python `unittest`, Node test runner, Playwright, Lighthouse CI.
- Deployment: Docker image published by GitHub Actions; Render-compatible startup script.

See [Architecture, Design, And Tradeoffs](./docs/architecture.md) for why these choices fit this project.

## Documentation

- [Architecture, Design, And Tradeoffs](./docs/architecture.md)
- [Operations, Deployment, Testing, And Incidents](./docs/operations.md)
- [Agent Harness](./docs/agent-harness.md)
- [Resume Deep Dive Briefing](./docs/resume-deep-dive.md)
- [Traditional Chinese Docs](./docs/README.zh-TW.md)

## API Endpoints

- `GET /api/stats`
- `GET /api/records?violationCount=&type=&location=&dateFrom=&dateTo=&page=&pageSize=`
- `GET /api/locations`
- `POST /api/import/crawl`
- `POST /api/import/pdf-url`
- `POST /api/import/pdf-file`
- `POST /api/import/geocode`
- `GET /api/import/logs`

- `POST /api/admin/auth/login`
- `POST /api/admin/auth/logout`
- `GET /api/admin/auth/session`

Protected admin endpoints use a server-side session cookie. Open `/admin`, enter the existing `ADMIN_TOKEN`, and click **Login**. The token is submitted once and cleared after successful login; subsequent requests use an HttpOnly cookie. Click **Logout** to revoke that session. The retired `x-admin-token` header is no longer accepted.

Sessions expire after 30 minutes idle or 8 hours total, and survive page refresh while valid. Deployments and process restarts invalidate them. Login is limited to 10 attempts per rolling minute across the application process. All admin mutations require same-origin validation and `x-admin-csrf: 1`; production cookies are Secure and SameSite Strict. Existing Render environment values remain unchanged; no extra service or session database is needed. See [admin authentication operations](docs/operations.md#admin-authentication-hardening) for origin configuration, rotation, local HTTP testing and troubleshooting.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run test:e2e
npm run lighthouse:ci
npm run build
./init.sh
```

## Deployment Notes

The complete app needs Next.js API routes, SQLite, Python PDF parsing, uploads, logs, and admin endpoints. Deploy it as a Docker/Node service rather than a static site.

Recommended durable deployment:

- Render paid web service with persistent disk.
- Fly.io with volume.
- Railway or VPS with persistent filesystem.

Render free works for demos, but SQLite data and uploaded files can reset after restarts or redeploys.

## Known Limitations

- PDF layouts may change; incomplete parsed rows are retained with `needsReview=true`.
- Nominatim can rate-limit cloud providers. Use cached/local geocoding for deployment.
- SQLite is intentionally local-first. A multi-user production system may eventually need Postgres or another managed database.

### Optional API security observability

The existing admin page includes a privacy-preserving Security & Operations panel. Set `ENABLE_API_OBSERVABILITY=true` on the service and redeploy to enable aggregate-only route, latency, export and authentication metrics; it is disabled by default. Resource guards remain active independently. See [operations](docs/operations.md#privacy-preserving-api-observability-f16).

## Publication governance and verified release

See [publication policy](docs/publication-policy.md) and [assurance roadmap](docs/assurance-roadmap.md). Container release excludes the identifiable seed and requires a private PSD_SEED_PATH mount and a persistent writable SQLite volume. Do not deploy the proposed release before configuring those owner-controlled resources. Review historical Git objects and data retention separately. The unified gate includes static, behavioral, formal and container validation. Mutation testing is measured separately until a reviewed baseline establishes a blocking threshold.
