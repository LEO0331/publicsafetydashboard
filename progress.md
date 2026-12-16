# Progress Log

## 2026-11-27 (F17 lightweight Phase 2 governance)

- F16 merged via PR #19, both PR and branch verify checks passed. User reports existing admin sections accessible after setting flag; no independent live security-report validation.
- Reviewed parser condition and source visibility queries. Added bilingual guidance without changing public records, parser, review flags or source visibility. Confirmed official withdrawal/replacement workflow remains separate.
- Added protected sparse CSV, ended-bucket JSONL backup/restore (strict schema, bounded size/time, overlap/age guards), capped operation events, fixed investigation indicators and collapsed report details. No new env vars or dependencies; no identity attribution or durable audit storage.
- Added regression tests for recovery, authorization, privacy, caps, indicators and compact UI. Remote checks pending; local ./init.sh not run through MCP. Review checks and deploy only after approval.

## 2026-11-27 (F16 privacy-preserving API observability)

- Integrated fixed-label route/status/latency/client/auth/row counts, bounded in-memory windows and structured aggregate logs, optional protected bilingual report. No raw IP, identity, search filters, person-level history or request data retained by the module.
- Added timing-safe token validation, maintenance serialization, bounded body reads and explicit CSV size/row limits. No public-data changes, dependencies, migration or extra hosting. Unknown API catch-all is limited to paths reaching the handler; this is not full ingress coverage.
- Added unit/integration and real-handler E2E assertions, including redaction, guard behavior and bilingual panel. Remote CI pending. Local ./init.sh was not run through MCP (no local checkout/runtime); final acceptance and production proxy/host logging review remain outstanding.
- Next: review PR and CI; deploy only after approval, enable optional flag in Render, collect normal-use observations.

## 2026-11-17 (F15 security audit fixes)

- Preserved hidden records during PDF replacement and counted all stored rows for empty-database seeding. Added a reviewed source manifest for official withdrawals and corrections, without changing the existing bundled announcement data.
- Limited announcement URL imports and redirects to approved Taipei HTTPS hosts, capped bytes read, cleaned staging files, and limited public JSON/CSV to approved display fields and citations. Excluded locations only associated with hidden records or sources from geocoding.
- Separated read-only monthly preparation from write-enabled publication, and tied automated images to the revision verified by CI. Updated Next.js and Lighthouse tooling and resolved the npm advisories.
- Verification: `./init.sh` passed lint, typecheck, 42 Python tests, five Node integration tests, and coverage. Production build, nine Chrome E2E checks, Lighthouse on two routes, actionlint, disposable SQLite migration, and `npm audit --json` (zero affected packages) passed. Seed round-trip reproduced 96 sources and 2,436 records.
- Follow-up: verify the first hosted monthly publish and image deployment after merge. Live Python 3.14 requests to Taipei were blocked by certificate-chain verification on this host, while the system curl could read the official listing. Git history and existing backups require separate handling for any confirmed takedown.

## 2026-11-05 (CI fix: Tailwind CSS v4 PostCSS integration)

- Failed workflow: [CI run 39183485868, job 117840989954](https://github.com/LEO0331/publicsafetydashboard/actions/runs/39183485868/job/117840989954). Lint, TypeScript checks, unit/integration tests and coverage succeeded. Playwright E2E failed while `npm run build` compiled `app/globals.css` and Leaflet CSS with the incompatible Tailwind 4 PostCSS plugin; Lighthouse was skipped.
- Fix: use `@tailwindcss/postcss@4.3.3` in `postcss.config.js`, replace legacy global `@tailwind` directives with Tailwind v4 `@import` and explicit `@config`, and update `package.json` plus the npm lockfile.
- Dependency scope: the lockfile was regenerated via a temporary GitHub Actions workflow, [run 41990250929](https://github.com/LEO0331/publicsafetydashboard/actions/runs/41990250929), successfully; 824 pre-existing dependency versions were preserved and 38 packages were added to support the plugin. The temporary workflow was removed afterward.
- Verification: [PR #14 CI run 41990856174](https://github.com/LEO0331/publicsafetydashboard/actions/runs/41990856174) passed `npm ci`, Python dependencies, Playwright Chromium installation, lint, typecheck, tests, coverage, E2E production build, and Lighthouse. Pinning `.github/workflows/ci.yml` to `ubuntu-24.04` resolved a newly observed Playwright 1.60.0 incompatibility with GitHub's Ubuntu 26.04 runner. Local `npm ci`/full `./init.sh` not run because this environment cannot resolve npm registry; GitHub Actions provides end-to-end execution evidence.
- Risk/next step: review and merge PR #14 at discretion; all current CI stages pass. No public records, coordinates, or ingestion logic were modified. Other dependency audit findings remain separate work.

## 2026-10-06 (Monthly refresh verification fix)

- Root cause: the monthly workflow exports new seeds before `npm test`. Seed tests froze September totals (2,407 records, 94 sources, 490 cache rows, 412 mapped, 78 unresolved, 34 review rows); the supplied run added 15 records and seven cache rows and failed before committing.
- Changed `tests/unit/test_ingestion.py` to compare actual database counts against current seed contents instead of historical totals. Kept nonempty data, photo exclusion, review flag preservation, idempotency, cache uniqueness, published-location membership, and mapped/not-found checks.
- Added a regression with 15 additional synthetic records and seven synthetic cache rows in temporary files; no committed data or public services were changed.
- Updated F14 in `feature_list.json` and the session handoff; no active feature remains.
- Verification: `./init.sh` passed lint, typecheck, 30 Python unit tests, five Node integration tests, Python coverage 85.59%, and Node line coverage 96.01%. Used Git Bash with `NPM_CONFIG_SCRIPT_SHELL` and bundled Python 3.12 via a local ignored wrapper; TMP/TEMP pointed to `.tmp-tests` for sandbox-compatible SQLite tests. Git Bash required execution outside the sandbox.
- Risks/gaps: the remote scheduled workflow and live fetch were not rerun here. Existing dependency audit findings remain outside this fix. Next action: commit the fix to main and rerun Monthly Taipei DOT refresh to publish the newly fetched seeds.

## 2026-05-28

### Current focus
- Bootstrapping harness and execution guardrails.

### Completed
- Added project harness file: `AGENTS.md`.
- Added feature/state tracker: `feature_list.json`.
- Added verification entrypoint: `init.sh`.
- Added session restart aid: `session-handoff.md`.

### Verification evidence
- `./init.sh` executes and reports current repository readiness.

### Open risks / gaps
- Application codebase has not been scaffolded yet.
- Verification commands are currently preflight checks only; they will enforce lint/type/test once tooling exists.

### Next action
- Start F01: scaffold Next.js + TypeScript + Tailwind and SQLite schema.

## 2026-05-28 (F01 completion update)

### Completed
- Scaffolded Next.js App Router + TypeScript + Tailwind baseline.
- Added SQLite schema using Drizzle (`sources`, `offender_records`, `geocoded_locations`).
- Generated and applied initial SQL migration under `drizzle/migrations`.
- Added DB client wiring at `src/db/client.ts`.

### Verification evidence
- `npm run db:generate` passed.
- `npm run db:migrate` passed.
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm run build --webpack` passed.
- `./init.sh` passed.

### Notes
- Prisma schema engine failed in this environment; switched to Drizzle ORM (allowed by project spec) to keep F01 unblocked.

### Next action
- Start F02: implement Taipei DOT crawler script with pagination, URL extraction, dedupe, politeness delay, and source logging.

## 2026-05-28 (F02-F07 completion update)

### Completed
- F02: Added Taipei DOT crawler with pagination, PDF extraction, URL dedupe, polite delay, descriptive User-Agent, and source logging.
- F03: Added one-PDF importer and parser with pdfplumber table extraction, text fallback, violation count/type/alcohol parsing, parser confidence, and `needsReview`.
- F04: Added `/api/records`, `/api/stats`, dashboard summary cards, filters, table, source PDF links, and disabled-by-default name search under advanced.
- F05: Added cached Nominatim geocoding script, `/api/locations`, and lazy Leaflet map tab grouped by location.
- F06: Added admin import page and import/log endpoints protected by `x-admin-token`.
- F07: Added seed script, README, and focused Python/Node tests.

### Verification evidence
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed: 7 Python tests and 1 Node API filter test.
- `npm run build` passed with Next.js webpack build.
- `./init.sh` passed and reran lint, typecheck, and tests.

### Remaining risks / gaps
- Real PDF extraction quality still needs validation against several live Taipei announcement PDFs.
- PyMuPDF is listed as a dependency but the implemented parser currently uses pdfplumber plus text fallback.
- Leaflet markers are grouped by shared location records; visual marker clustering can be enhanced later if many geocoded points overlap.
- Nominatim calls require network access and should remain import-time only.

### Next action
- Import the example PDF after installing Python dependencies, then visually inspect parsed `needsReview` rows and map geocoding results.

## 2026-05-28 (E2E coverage update)

### Completed
- Added Playwright e2e harness with isolated SQLite fixture database.
- Added e2e coverage for dashboard stats, table rendering, violation count/type/location filters, grouped location data, map tab visibility, and admin unauthorized import behavior.
- Added stable frontend test selectors for business-critical UI states.

### Verification evidence
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed.
- `npm run test:e2e` passed: 3 Playwright tests.

### Remaining risks / gaps
- E2E uses deterministic fixture data rather than live Taipei PDF import to avoid network flakiness.
- A future live-import smoke test can be added behind an explicit opt-in network flag.

## 2026-05-28 (Lighthouse CI update)

### Completed
- Added Lighthouse CI configuration for `/` and `/admin`.
- Added `npm run lighthouse:ci` with deterministic fixture DB seeding, production build, local Next server, and Playwright Chromium discovery.
- Added GitHub Actions CI workflow for install, lint, typecheck, unit/integration tests, Playwright e2e, and Lighthouse CI.
- Improved metadata, viewport/theme color, and dashboard skip-link accessibility.

### Verification evidence
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed.
- `npm run lighthouse:ci` passed.
- Lighthouse scores:
  - `/`: Performance 100, Accessibility 100, Best Practices 96, SEO 100.
  - `/admin`: Performance 100, Accessibility 95, Best Practices 96, SEO 100.
- `npm run build` passed.
- `./init.sh` passed.

### Remaining risks / gaps
- Local sandbox may require elevated permission for Lighthouse because it starts a localhost server.
- CI installs Chromium with Playwright before running e2e and Lighthouse.

## 2026-05-28 (Playwright interactive QA update)

### Completed
- Attempted persistent `js_repl` Playwright session for interactive QA.
- Added interactive QA e2e coverage for desktop viewport fit, no page-level horizontal overflow, mobile filtering, and empty-state behavior.
- Re-ran the business-flow e2e suite against a seeded SQLite database and production Next build.

### Verification evidence
- `npm run test:e2e` passed: 5 Playwright tests.
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed.
- `./init.sh` passed.

### Remaining risks / gaps
- `js_repl` could import Playwright, but Chromium launch was blocked by the current sandbox (`MachPortRendezvousServer ... Permission denied`).
- Functional and visual-fit checks were completed through the repo Playwright runner instead of a persistent `js_repl` browser session.

## 2026-05-28 (Project structure wrap-up)

### Completed
- Moved reusable UI from `components/` to `src/components/`.
- Moved e2e database seeding to `e2e/fixtures/`.
- Split tests into `tests/unit/` and `tests/integration/`.
- Removed unused Prisma placeholder files and direct Prisma dependencies.
- Removed generated Python cache files and empty legacy directories.
- Added `docs/` with architecture, design, testing, operations, and project-structure documentation.
- Updated README, Tailwind config, package scripts, and test imports for the new layout.

### Verification evidence
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed.
- `npm run build` passed.
- `npm run test:e2e` passed with elevated localhost binding permission: 5 Playwright tests.
- `npm run lighthouse:ci` passed with elevated localhost binding permission.
- `./init.sh` passed.

### Remaining risks / gaps
- Local e2e still needs localhost binding permission in the sandbox.

## 2026-05-28 (Code review fixes, cleanup, CI/CD, Playwright)

### Completed
- Fixed admin authorization to fail closed when `ADMIN_TOKEN` is missing or left as `change-me`.
- Protected `/api/import/logs` with the same admin token boundary.
- Replaced user-controlled upload filenames with generated safe filenames.
- Removed accidental uniqueness on `sources.source_url` so one listing page can store multiple PDF sources.
- Updated stats and location queries to exclude records from hidden/corrected sources.
- Added migration `0001_known_taskmaster`.
- Added regression coverage for duplicate source pages, hidden sources, protected logs, and core UI flows.
- Added Dockerfile, `.dockerignore`, GitHub Actions deploy workflow, deployment docs, and Traditional Chinese README.
- Added app icon to remove favicon 404 discovered by Playwright CLI.

### Verification evidence
- `npm run db:migrate` passed.
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed.
- `npm run build` passed.
- `npm run test:e2e` passed with elevated localhost binding permission: 6 Playwright tests.
- `npm run lighthouse:ci` passed with elevated localhost binding permission.
- Playwright CLI smoke snapshot loaded the dashboard and reported no console errors after adding `app/icon.svg`.
- `./init.sh` passed.

### Remaining risks / gaps
- Docker is not installed in the local environment, so the Docker image build is covered by CI workflow/config review rather than a local `docker build`.
- Local e2e and Lighthouse still need localhost binding permission in the sandbox.

## 2026-06-08 (Bilingual UI, cleanup, and map explorer update)

### Completed
- Added persisted Traditional Chinese / English frontend language switching across dashboard and admin UI.
- Centralized bilingual copy, localStorage language persistence, date formatting, violation-count formatting, and violation-type labels in `src/components/uiLanguage.ts`.
- Extracted repeated language-toggle markup into `src/components/LanguageToggle.tsx`.
- Reworked the map tab into a ranked/searchable grouped-location explorer to avoid overwhelming users with too many pins.
- Replaced equal-density map pins with scaled grouped circles and a side list showing exact place, incident count, date range, and type breakdown.
- Tightened map coordinate filtering to check explicit `null` values instead of coordinate truthiness.
- Updated architecture, design, testing, feature tracker, and session handoff docs for the current implementation.

### Verification evidence
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed: 15 Python unit tests and 4 Node integration tests.
- `npm run test:coverage` passed: Python tracked modules 83.93% line coverage; Node server/integration coverage 97.76% line coverage.
- `npm run test:e2e` passed with bundled Node runtime: 8 Playwright tests.
- Production Next build passed as part of `npm run test:e2e`.
- `npm audit --audit-level=high` completed and reported dependency vulnerabilities requiring a dedicated upgrade pass.

### Remaining risks / gaps
- `npm audit --audit-level=high` reports high vulnerabilities in `drizzle-orm`, transitive `effect`/Prisma tooling, and `tmp` via Lighthouse tooling. Several suggested fixes are breaking upgrades and were not applied during this cleanup/map pass.
- `.omx/` runtime state files are modified locally but were intentionally ignored per user instruction.
- Local production build/E2E may need the bundled Node runtime because the default local Node can be below Next's required version; rebuild `better-sqlite3` afterward for the default runtime.

### Next action
- If release-blocking dependency hygiene is required, run a dedicated dependency-upgrade pass for Drizzle, Next/PostCSS advisories, and Lighthouse/transitive tooling, then rerun full CI gates.

## 2026-06-09 (Frontend pagination and harness review)

### Current State
- Core dashboard remains implemented and deployable on Render.
- Frontend records pagination is now exposed instead of showing only the first 50 filtered records.
- Harness lifecycle/state docs were updated after `harness-creator` validation.

### Completed
- Added fixed-size frontend pagination for dashboard records: bilingual summary, previous/next controls, disabled boundary states, and filter reset to page 1.
- Added API pagination offset regression coverage in the Node integration tests.
- Updated Playwright E2E assertions for Traditional Chinese and English pagination summaries.
- Updated `feature_list.json` with validator-friendly `name`, `description`, and `dependencies` fields plus F08 evidence.
- Updated `AGENTS.md` startup/end-of-session workflow and `session-handoff.md` restart markers.
- Added bilingual `docs/agent-harness*` documentation and linked it from the docs index.
- Fixed `scripts/check-node-coverage.mjs` so it accepts current Node coverage summary output while preserving the 80% gate.

### Verification evidence
- `node /Users/Leo/.agents/skills/harness-creator/scripts/validate-harness.mjs --target /Users/Leo/Documents/publicsafetydashboard` initially reported `68/100`; lifecycle was the bottleneck.
- `node /Users/Leo/.agents/skills/harness-creator/scripts/validate-harness.mjs --target /Users/Leo/Documents/publicsafetydashboard` passed after updates: `100/100`.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 18 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.83% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed with elevated localhost permission: 8 Playwright tests.

### Remaining risks / gaps
- Local `/usr/local/bin/node` is `20.2.0`, below Next.js `>=20.9.0`; use a supported Node runtime for build/E2E.
- Switching Node runtimes can require `npm rebuild better-sqlite3` because SQLite uses a native module.
- Dependency audit findings remain deferred to a dedicated dependency-upgrade pass.
- `.omx/` runtime state files are modified locally but intentionally ignored per user instruction.

### Next action
- Rerun `./init.sh` with a supported Node runtime before final publish/merge, then commit the scoped app, test, and harness changes.

## 2026-06-10 (Demo map geocode seed)

### Current State
- The bundled 50-record starter dataset now has a committed map coordinate cache for all unique starter locations.
- The map still displays grouped locations with top-location folding; it does not show one marker per person.

### Completed
- Added 32 `local-demo-seed` cached coordinates to `data/seed/geocoded_locations.json`, covering every unique `locationText` in the starter records.
- Added a unit regression that compares starter record locations against the geocode seed and verifies the seed inserts into a migrated SQLite database.
- Updated public README and deployment/operations docs in English and Traditional Chinese to explain the demo geocode cache and Render behavior.

### Verification evidence
- `python3 -m json.tool data/seed/geocoded_locations.json` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.83% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed with elevated localhost permission: 8 Playwright tests.

### Remaining risks / gaps
- Demo coordinates are approximate road/landmark centroids for visualization, not authoritative geocoding results.
- Additional imported PDFs still need `/admin` geocoding or a refreshed committed geocode cache.

### Next action
- Redeploy Render so startup runs `scripts/seed_geocode_cache.py` and imports the committed demo map cache.

## 2026-06-10 (Publish readiness utilities)

### Current State
- The dashboard now includes lightweight publish-readiness utilities beyond the original F01-F07 scope.
- Admin correction behavior remains reversible through `is_hidden`; no delete workflow was added.

### Completed
- Added data freshness and rows-needing-review summary to `/api/stats` and the dashboard.
- Added filtered CSV export at `/api/records/export.csv`.
- Added admin-only `/api/admin/review` and `/api/admin/hide` routes.
- Added admin UI sections for review rows and source hide/unhide maintenance.
- Added a map legend explaining grouped circles, size encoding, and approximate demo coordinates.
- Added `docs/superpowers/plans/2026-06-10-publish-readiness-features.md`.
- Updated README and operations docs in English and Traditional Chinese.

### Verification evidence
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 98.31% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed with elevated localhost permission: 9 Playwright tests.

### Remaining risks / gaps
- Admin hide/unhide is intentionally basic and token-protected; it is suitable for a demo/admin utility, not a full audit workflow.
- CSV export is public and intentionally limited to table fields already shown in the dashboard.
- Dependency audit findings remain deferred to a dedicated dependency-upgrade pass.

### Next action
- Run `./init.sh` with a supported Node runtime before committing, then redeploy Render.

## 2026-06-10 (Whole-project code review fixes)

### Current State
- Whole-project code review completed after the publish-readiness feature batch.
- No critical application defects remain in the reviewed code paths.

### Completed
- Hardened CSV export against spreadsheet formula injection by prefixing formula-like cell values before CSV escaping.
- Tightened `/api/admin/hide` validation so `hidden` must be a real boolean; string values such as `"false"` no longer coerce to `true`.
- Corrected data freshness so latest source dates are computed from visible sources, including visible sources with zero parsed rows.
- Made admin action loading state fail-safe with `try/catch/finally`.
- Ran non-force `npm audit fix`, which updated lockfile resolutions and reduced high advisories from 5 to 2. Next resolved to 16.2.9.

### Verification evidence
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 98.35% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed with elevated localhost permission: 9 Playwright tests.
- `PATH=/opt/homebrew/bin:$PATH npm audit --audit-level=high` still reports 2 high advisories requiring force/breaking upgrades.

### Remaining risks / gaps
- `drizzle-orm <0.45.2` high advisory remains; `npm audit` suggests `--force` and a breaking upgrade. Current app uses parameterized raw SQL and does not interpolate user-controlled identifiers, but this should still be handled in a dedicated dependency-upgrade pass.
- `tmp <=0.2.5` high advisory remains through Lighthouse tooling; `npm audit` suggests force-downgrading `@lhci/cli`, so this also needs a dedicated toolchain upgrade/replacement pass.
- Moderate advisories remain in dev/build tooling (`@hono/node-server` via Prisma optional tooling, esbuild via drizzle-kit, postcss via Next nested dependency, uuid via Lighthouse tooling).

### Next action
- Run `./init.sh` with a supported Node runtime, then commit and redeploy. Schedule a dedicated dependency-upgrade pass for Drizzle and Lighthouse tooling.

## 2026-06-10 (Docs and root structure cleanup)

### Current State
- Docs folder was consolidated to reduce overlapping files while preserving English and Traditional Chinese coverage.
- Root `.ts`, `.mjs`, `.cjs`, and `.json` config files were reviewed and intentionally left at the repository root because the relevant tools discover them there.

### Completed
- Merged architecture, design, project structure, tech-stack rationale, alternatives, and system-level tradeoffs into `docs/architecture.md` and `docs/architecture.zh-TW.md`.
- Merged operations, deployment, testing, CI, geocoding maintenance, and incident response into `docs/operations.md` and `docs/operations.zh-TW.md`.
- Updated docs indexes and root README links to point to the consolidated docs.
- Removed redundant split documentation files after consolidation.
- Updated `session-handoff.md` so future sessions reference the consolidated docs.

### Verification evidence
- Stale docs link scan passed for removed docs paths.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed and produced expected static pages plus dynamic API routes.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- No runtime root config files were moved; moving them would require tool-specific config overrides and would increase deployment risk.
- `.omx/` runtime state remains ignored for project cleanup decisions.

## 2026-06-10 (Whole-project deslop pass)

### Current State
- Whole-project cleanup ran after docs consolidation and code-review fixes.
- Existing behavior was locked before edits with lint, typecheck, and unit/integration tests.

### Completed
- Removed duplicated admin refresh logic in `app/admin/page.tsx` by centralizing log/review/source loading into one typed helper.
- Kept admin JSON handling defensive so failed or malformed admin responses clear admin lists instead of throwing into the UI.
- Added an invalid-pagination regression assertion for `/api/records` server query behavior.
- Centralized positive integer parsing in `src/server/queries.ts` so invalid `page`/`pageSize` strings fall back safely instead of reaching SQLite as `NaN`.
- Scanned app/source/test/script files for obvious debug leftovers, TODO markers, broad suppressions, and placeholder slop. No additional safe deletion targets were found.

### Verification evidence
- Regression test failed before the query fix with `SQLITE_MISMATCH`, confirming the pagination gap.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 98.39% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed and produced expected dynamic API routes.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- `PATH=/opt/homebrew/bin:$PATH npm audit --audit-level=high` still fails with 2 high advisories (`drizzle-orm`, `tmp` through Lighthouse tooling) plus moderate dev/build advisories. These require a separate dependency/toolchain upgrade pass because suggested fixes are breaking or force downgrades.
- E2E was not rerun in this deslop pass because the edits are server pagination normalization and admin fetch refactoring already covered by integration tests and prior e2e coverage.

## 2026-06-10 (Short-loop reliability upgrades)

### Current State
- Two bounded improvement loops were run after the project was already passing normal gates.
- Scope stayed limited to API response hygiene and admin import request robustness.

### Completed
- Added `src/server/http.ts` with shared `jsonNoStore`, `noStoreHeaders`, and defensive JSON object parsing helpers.
- Applied explicit `Cache-Control: no-store` to public dashboard APIs, CSV export, admin APIs, import logs, and admin authorization failures.
- Hardened JSON import routes so malformed JSON or non-object bodies are handled through normal validation paths instead of surfacing as server errors.
- Tightened `/api/import/pdf-url` validation so URL must be a non-empty string and title falls back only when it is not a usable string.
- Added Playwright assertions that records, locations, CSV export, admin review, unauthorized logs, invalid hide, and malformed PDF URL import responses include `no-store`.

### Verification evidence
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed: 9 Playwright tests.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- No dependency upgrades were attempted in this short-loop pass.
- HTTP helper coverage is enough for current gates, but direct unit tests for `readJsonObject` can be added later if that helper grows.

## 2026-06-10 (Scale indexes and expanded public PDF seed)

### Current State
- Starter data now covers six dated Taipei DOT public `公布名單` PDF announcements instead of two.
- SQLite schema has additional composite indexes for common dashboard filters and admin review queues.

### Completed
- Added parsed records for official listing items:
  - `115.03.25臺北市酒(毒)駕及拒測累犯公布名單`
  - `115.02.25臺北市酒(毒)駕及拒測累犯公布名單`
  - `115.01.28臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.12.24臺北市酒(毒)駕及拒測累犯公布名單`
- Expanded `data/seed/initial_announcements.json` to 6 sources and 172 parsed records.
- Added migration `0002_odd_brother_voodoo.sql` for visible-record/source indexes:
  - `offender_records_hidden_date_idx`
  - `offender_records_hidden_count_idx`
  - `offender_records_hidden_location_idx`
  - `offender_records_hidden_review_idx`
  - `sources_hidden_published_date_idx`
  - `sources_hidden_downloaded_at_idx`
- Updated `getLocations()` so SQLite groups by `location_text` and aggregates count/date range before Node parses type breakdowns.
- Updated seed tests, README, and architecture/operations docs for the expanded dataset.
- Added root `dev.db` ignores and corrected local ignored `.env` to use `./drizzle/dev.db`.

### Verification evidence
- `PATH=/opt/homebrew/bin:$PATH SQLITE_PATH=./drizzle/dev.db npm run db:migrate` applied the new migration to the app DB.
- `python3 scripts/seed_initial_data.py` seeded local DB with 6 sources and 172 records.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.61% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run test:e2e` passed: 9 Playwright tests.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- New PDF binaries were downloaded only to `/private/tmp` for parsing and were not committed; the project continues to commit parsed seed JSON only.
- Attempted local Nominatim geocoding for new locations failed because the local Python SSL trust chain rejected the certificate. The committed demo geocode cache remains a selected approximate subset; additional coordinates can be generated later from a host with working CA trust or through `/admin`.

## 2026-06-10 (Complete first-page same-format PDF seed)

### Current State
- Starter data now includes every same-format `公布名單` PDF visible on the current first page of the Taipei DOT listing.
- The seed still excludes the separate `三次以上且設籍本市者` subtype to keep the starter dataset consistent.

### Completed
- Added parsed records for seven additional official PDFs:
  - `114.11.26臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.11.12臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.10.22臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.10.08臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.09.24臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.09.10臺北市酒(毒)駕及拒測累犯公布名單`
  - `114.08.27臺北市酒(毒)駕及拒測累犯公布名單`
- Expanded `data/seed/initial_announcements.json` to 13 sources and 395 parsed records.
- Re-seeded local `drizzle/dev.db` to 13 sources and 395 records.
- Updated README, operations docs, and seed tests for the new source/record counts.

### Verification evidence
- Each added PDF parsed with zero `needsReview` rows.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.61% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- PDF binaries were used only as temporary parser inputs in `/private/tmp/psd-pdfs` and were not committed.
- Full historical backfill beyond the current first listing page remains a separate import/backfill task.

## 2026-06-10 (PageSize=105 regular PDF seed expansion)

### Current State
- Starter data now includes all 91 matching regular announcement PDFs from the official `PageSize=105` listing.
- Seed excludes the separate `三次以上且設籍本市者` subtype and includes regular `臺北市酒(毒)駕及拒測累犯公布名單`, `臺北市酒(毒)及拒測駕累犯公布名單`, and `臺北市酒駕累犯公布名單` files.

### Completed
- Downloaded the remaining 78 matching official PDFs to `/private/tmp/psd-pdfs-full` for parsing only.
- Parsed all 78 additional PDFs with zero hard failures.
- Expanded `data/seed/initial_announcements.json` to 91 sources and 2,357 parsed records.
- Preserved 34 older-layout partial rows as `needsReview=true` instead of discarding them.
- Re-seeded local `drizzle/dev.db` to 91 sources and 2,357 records.
- Updated README, operations docs, and seed tests for the expanded PageSize=105 dataset.

### Verification evidence
- `python3 scripts/seed_initial_data.py` seeded local DB with 91 sources, 2,357 records, and 34 review rows.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.61% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- PDF binaries remain temporary parser inputs only and are not committed.
- 34 rows need manual review because older 111-year PDF layouts are less consistent; this is expected and visible through the existing admin review workflow.

## 2026-06-10 (Expanded starter geocode cache)

### Current State
- Starter map data now includes cached coordinates for 412 of 490 unique starter locations from the 91-source seed dataset.
- The local SQLite `geocoded_locations` table also records 78 unresolved Nominatim lookups, but the committed JSON cache exports only resolved coordinates with latitude and longitude.

### Completed
- Filled local `geocoded_locations` using location-only queries in the form `臺北市 {locationText}`.
- Exported the resolved cache to `data/seed/geocoded_locations.json`.
- Updated seed tests and public docs to reflect the 412 resolved / 78 unresolved split.

### Verification evidence
- Geocode fill completed with 490 processed locations, 412 successful coordinates, 78 not found, and 0 errors.
- `python3 scripts/export_geocode_cache.py` exported 412 geocoded locations to `data/seed/geocoded_locations.json`.
- `PATH=/opt/homebrew/bin:$PATH npm run lint` passed.
- `PATH=/opt/homebrew/bin:$PATH npm run typecheck` passed.
- `PATH=/opt/homebrew/bin:$PATH npm test` passed: 19 Python unit tests and 4 Node integration tests.
- `PATH=/opt/homebrew/bin:$PATH npm run test:coverage` passed: Python tracked modules 83.23% line coverage; Node tracked files 97.61% line coverage.
- `PATH=/opt/homebrew/bin:$PATH npm run build` passed.
- `PATH=/opt/homebrew/bin:$PATH ./init.sh` passed, including lint, typecheck, test, and coverage gates.

### Remaining risks / gaps
- Nominatim could not resolve 78 complex or ambiguous location strings; these should be retried conservatively or reviewed manually later.
- The committed JSON cache contains only successful geocodes, so unresolved rows are not pre-seeded on new deployments.

## 2026-09-01 (Official announcement data refresh)

### Current State
- Bundled regular Taipei DOT announcement data is current through `115.08.26` (2026-08-26), the latest regular entry in the official listing checked on 2026-09-01.
- The seed contains 94 sources and 2,407 parsed records, up from 91 sources and 2,357 records.

### Completed
- Parsed and added the regular official PDFs dated `115.06.24`, `115.07.22`, and `115.08.26` (18, 15, and 17 records respectively).
- Preserved the existing dataset boundary: the separate `三次以上且設籍本市者` subtype remains excluded.
- Added a reusable `scripts/export_initial_seed.py` exporter and corrected crawled-source imports to retain their downloaded content hashes.
- Updated seed assertions and public documentation for the new counts and current-through date.

### Verification evidence
- Official source listing checked: latest regular announcement `115.08.26臺北市酒駕及拒測累犯公布名單`, published 115-08-26.
- Export integrity check: 94 sources, 2,407 records, and 0 missing content hashes.
- `git diff --check` passed.
- Python unit and coverage test commands were attempted with the bundled Python runtime. They are blocked on Windows because existing tests leave SQLite database handles open while `TemporaryDirectory` removes them; this is an existing cross-platform test-cleanup issue, unrelated to the refreshed data.
- `./init.sh` could not run in this Windows session because the available Bash service returned `E_ACCESSDENIED`; JavaScript dependencies are not installed locally, so lint/typecheck/integration tests could not run.

### Remaining risks / gaps
- The geocode cache remains at 412 resolved locations; new location strings from these three announcements will not appear on the map until a compliant location-only geocoding refresh is performed.
- Redeploy is still required for an empty Render database to receive the refreshed bundled seed.

## 2026-09-30 (Year-agnostic monthly refresh and incremental map maintenance)

### Completed
- Added semantic regular-announcement title matching across ROC years and punctuation variants. All 94 bundled historical titles still match; the separate `三次以上且設籍本市者` series is excluded.
- Added a scheduled/manual monthly GitHub Actions workflow that restores both seeds in a temporary database, imports only newly discovered valid PDFs, exports announcement data before geocoding, verifies generated files, and commits only changed seed JSON files. A bot commit explicitly dispatches CI, which feeds the existing deployment workflow.
- Made geocoding sequential and configurable with a 25-query batch default and 16-second delay. Cached coordinates and permanent `not_found` outcomes avoid repeat lookups; transient failures remain pending and HTTP 429 stops the batch.
- Added the 78 documented historical not-found locations to the durable geocode seed without coordinates. The map API reuses coordinates by normalized query and leaves unresolved locations as `lat: null`, `lng: null` while retaining all records and counts.
- Added mocked tests for future ROC years, cache reuse, duplicate locations, not-found, transient errors, rate limiting, deterministic export, and publication during provider failure. Closed SQLite test handles for Windows verification.

### Verification evidence
- `./init.sh` passed using Git Bash as `NPM_CONFIG_SCRIPT_SHELL`: lint, typecheck, 29 Python unit tests, 5 Node integration tests, Python coverage 84.09%, Node line coverage 96.01%.
- `npm run build` passed.
- Temporary database migration plus `seed_initial_data.py` and `seed_geocode_cache.py` restored 94 sources, 2,407 records, and 490 cache rows (412 mapped, 78 known not-found). Re-exporting both seed files matched the committed JSON byte for byte.
- Both workflow YAML files parsed, and `git diff --check` passed. No automated test contacted public Nominatim.

### Remaining risks / next action
- The scheduled GitHub Actions run and live Taipei DOT listing/PDF download were not executed in this local verification. Monitor the first run's summary and inspect its generated seed diff before relying on the schedule.
- The remaining locations introduced by the latest three bundled announcements may still need a bounded location-only geocode batch; no live Nominatim requests were made for this change.
- Existing dependency audit findings remain outside this feature; local `npm ci` reported 28 advisories (1 critical, 15 high, 9 moderate, 3 low). Next: review this diff, commit and deploy the workflow, then observe its first scheduled or manual run.

## 2026-11-27 — F18 Admin authentication hardening (in progress)

- Confirmed PR #20 merged at 9933050. Isolated worktree `.worktrees/admin-auth` preserves existing checkout changes.
- Backend, frontend, regression tests and bilingual documentation have explicit parallel ownership under F18. No public data or deployment changes.
- Initial sandboxed npm ci hit Windows EPERM; retrying the same locked install with reviewed sandbox escalation.
- Next: integrate session lifecycle, run full verification and open the focused PR without merge/deploy.

### F18 completed implementation and local verification

- Added login/logout/session Route Handlers, shared bounded hashed opaque sessions (256-bit random ID;32 sessions;30-minute idle/8-hour absolute expiry), token rotation/removal invalidation, strict HttpOnly cookies and10-attempt rolling60-second login limiter. All existing admin routes share session authentication; retired x-admin-token is rejected.
- Every admin mutation checks exact trusted Origin and x-admin-csrf:1; Render external URL is trusted configuration, never forwarded headers. Loopback production testing requires explicit opt-in and exact configured browser origin. Rejected CSRF does not extend idle.
- Bilingual admin UI now requires explicit login and clears credentials; refresh restores valid sessions. Abort/generation guards and bounded status/expiration checks remove protected data on logout, unauthorized access or offline expiry. Existing import/review/visibility/security sections preserved, Phase2 details remain collapsed.
- Authentication events reuse bounded audit actions without aggregate-v1 schema changes. No auth values, cookies, IDs/hashes, bodies or IPs are logged. English/Traditional Chinese operations docs cover rotation, Render and troubleshooting.
- Verification: ./init.sh passed lint/typecheck,42 Python tests and21 Node tests; coverage84.06% Python/86.51% Node, existing80% gates unchanged. npm run test:e2e passed production build and15 Chromium tests. npm run lighthouse:ci passed all assertions for both pages. git diff --check passed. Windows verification uses Git Bash as npm script shell and installed Python3.14; remote CI uses Node22/Python3.12.
- Corrected verification portability: init recognizes a Git worktree .git file; standalone TypeScript6 test compilation explicitly loads Node types. First browser run exposed Next loopback URL normalization; added exact configured test origin and restricted loopback normalization regression. All final checks passed.
- Risks/trade-offs: process-local sessions/limiter reset at restart/deploy, no cross-process sessions; a shared credential has no individual attribution; global login abuse can temporarily affect legitimate operators. Offline UI deadline recheck is bounded5s, and browser background timer throttling can delay UI updates until resumed; server expiry remains authoritative. Logout cannot revoke an already-started maintenance operation. No live imports/geocoding, records/visibility changes, merge or deployment.
- Next: publish focused PR, inspect remote CI, and await review before merge/deploy. Original checkout edits remain preserved outside isolated worktree.

## 2026-11-27 — Bounded admin review list (F19)

- User requested the minimal review-panel improvement, then authorized commit and push. Fetched origin/main and found 51 newer commits including admin session authentication. Integrated in isolated `.worktrees/admin-review-scroll` from 41345c9; preserved original checkout/unrelated changes. The original checkout's provisional F15 UI identifier becomes F19 because remote main already uses F15.
- Review rows now scroll within 384px, matching announcements, with keyboard focus/scroll support. Heading shows full pending count from the protected API, excluding hidden records/sources. Chinese/English shown-versus-total text explains the existing 25-row limit. Existing review guidance and ordering are preserved.
- Installed current locked dependencies without modifying manifests or lockfile. `npm run build` passed. Full `./init.sh` passed using Git Bash and bundled Python via an ignored local shim: lint, typecheck, 42 Python tests, 21 Node integration tests, and coverage gates (Node line coverage 86.14%).
- All 15 current Playwright tests passed, including login/logout and expired-session handling. A targeted authenticated browser check passed for actual API count, desktop/mobile bounded and keyboard scrolling, horizontal overflow, bilingual 25-of-42 display, and empty state.
- Remaining limitation: search, pagination, and review-resolution workflow remain deferred; API still returns only the first 25 rows. No source-data, dependency, or live-deployment changes.
- Next action: commit and push this verified change to main as authorized; inspect normal CI afterward. Original workspace remains preserved.


## 2026-12-16 — Engineering readiness backlog PSD-01–24 (draft PR #24)

Candidate implements publication quarantine, aggregate projections, tombstones, seed synchronization, bounded resource usage, shared validators, module refactors, reproducible locks, formal models and unified CI. See docs/assurance-roadmap.md for exact run evidence and outstanding items. Verified at f240817: 49 Python, 24 integration, 2 property tests, 82% Python combined coverage, 94.92% Node line coverage; zero npm/pip audit findings; TLC and format/visual review passed. Container scan, final browser/Lighthouse, mutation and owner governance remain open. No main merge or deployment.

## PR #24 CI repair candidate (2026-12-16)

- At 3b69388, [CI](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49700115938) passed E2E, assurance and TLC but failed Lighthouse (dashboard performance 0.86 median; required 0.90) and Trivy (80 high, 2 critical Debian OS findings). [Mutation run](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49700115973) completed TypeScript mutation execution, but Python failed because trampoline module names differed. TypeScript mutation quality is still diagnostic, not a passing score.
- Candidate renders only existing validated aggregate statistics on each dashboard request, removes initial dashboard entrance delays, defers location reads to the map tab, retains client revalidation, adds no-JavaScript aggregate regression, and reports both Lighthouse routes without changing thresholds. Python tests import the mutmut-qualified module; the absolute PYTHONPATH override is removed. The TypeScript AST graph now resolves runtime imports/re-exports and fails on empty traversal, cycles and forbidden edges, replacing the zero-module dependency-cruiser command. Knip remains diagnostic; the unused dependency-cruiser package/config remain pending removal.
- Container candidate uses the exact Node 22.23.5 Debian trixie runtime tag, isolates hashed Python dependencies in a venv and excludes runtime pip/build tools. Existing build digest retained. Runtime tag is not yet digest-pinned; obtain the digest from a successful CI build and pin it before release. No Trivy exceptions or gate changes. A clean scan, native/Python ABI compatibility, new browser baseline and all final-head checks remain unverified. Local init/build could not be run with the MCP-only checkout.
- Owner decisions on private seed, retention/storage/backups and branch protection remain open. Do not merge/deploy.

## PR #24 second CI repair (2026-12-16)

- At 8d1575b, [CI 49701438566](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49701438566) passed application verification (19 E2E; Lighthouse median dashboard 0.98, admin 0.99) and formal. Assurance stopped at Prettier on the architecture checker. Debian 13 image passed smoke but Trivy found 74 high and zero critical OS vulnerabilities. Python mutation reached clean repeat but failed on Hypothesis differing_executors; TypeScript mutation executed successfully, not a validated quality score.
- Commits 4bdd893 and 2891979 simplify architecture formatting, recognize existing CSS assets, keep Hypothesis decorators on stable functions with unittest wrappers and no suppressed health checks, and use the official digest-pinned Node 22.23.5 Alpine 3.24 image for matching native build/runtime ABI. Hash-locked Python installation is wheel-only; pip/build tools are excluded from runtime. Native SQLite and Python PDF/SSL import smoke checks added. No quality thresholds or security scan exclusions changed.
- New container build/scan, native compatibility, assurance and mutation results remain unverified until CI completes. No local init.sh through MCP. Knip and mutation score remain diagnostic; private publication/storage and ruleset owner decisions remain open. Keep draft, no merge/deployment.
