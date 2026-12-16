# Session Handoff — 2026-12-16

## PR #24 second CI repair (2026-12-16)

- At 8d1575b, [CI 49701438566](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49701438566) passed application verification (19 E2E; Lighthouse median dashboard 0.98, admin 0.99) and formal. Assurance stopped at Prettier on the architecture checker. Debian 13 image passed smoke but Trivy found 74 high and zero critical OS vulnerabilities. Python mutation reached clean repeat but failed on Hypothesis differing_executors; TypeScript mutation executed successfully, not a validated quality score.
- Commits 4bdd893 and 2891979 simplify architecture formatting, recognize existing CSS assets, keep Hypothesis decorators on stable functions with unittest wrappers and no suppressed health checks, and use the official digest-pinned Node 22.23.5 Alpine 3.24 image for matching native build/runtime ABI. Hash-locked Python installation is wheel-only; pip/build tools are excluded from runtime. Native SQLite and Python PDF/SSL import smoke checks added. No quality thresholds or security scan exclusions changed.
- New container build/scan, native compatibility, assurance and mutation results remain unverified until CI completes. No local init.sh through MCP. Knip and mutation score remain diagnostic; private publication/storage and ruleset owner decisions remain open. Keep draft, no merge/deployment.

Previous checkpoint:

## PR #24 CI repair candidate (2026-12-16)

- At 3b69388, [CI](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49700115938) passed E2E, assurance and TLC but failed Lighthouse (dashboard performance 0.86 median; required 0.90) and Trivy (80 high, 2 critical Debian OS findings). [Mutation run](https://github.com/LEO0331/publicsafetydashboard/actions/runs/49700115973) completed TypeScript mutation execution, but Python failed because trampoline module names differed. TypeScript mutation quality is still diagnostic, not a passing score.
- Candidate renders only existing validated aggregate statistics on each dashboard request, removes initial dashboard entrance delays, defers location reads to the map tab, retains client revalidation, adds no-JavaScript aggregate regression, and reports both Lighthouse routes without changing thresholds. Python tests import the mutmut-qualified module; the absolute PYTHONPATH override is removed. The TypeScript AST graph now resolves runtime imports/re-exports and fails on empty traversal, cycles and forbidden edges, replacing the zero-module dependency-cruiser command. Knip remains diagnostic; the unused dependency-cruiser package/config remain pending removal.
- Container candidate uses the exact Node 22.23.5 Debian trixie runtime tag, isolates hashed Python dependencies in a venv and excludes runtime pip/build tools. Existing build digest retained. Runtime tag is not yet digest-pinned; obtain the digest from a successful CI build and pin it before release. No Trivy exceptions or gate changes. A clean scan, native/Python ABI compatibility, new browser baseline and all final-head checks remain unverified. Local init/build could not be run with the MCP-only checkout.
- Owner decisions on private seed, retention/storage/backups and branch protection remain open. Do not merge/deploy.

Previous checkpoint:

Current objective: complete and verify PSD-01–24 in draft PR #24 (engineering/agent-readiness-backlog).

Evidence and per-item limitations: docs/assurance-roadmap.md. ADR: docs/adr/0001-publication-boundary.md. Prior full CI is not final-head verification. Latest checkpoint f240817 passed format/visual generation, expanded coverage, assurance and formal. The final synthetic golden is committed and the ambiguous error-alert locator has been narrowed. Prior container smoke passed but scan remains blocking at 80 high and 2 critical OS findings; prior browser run was 16 pass/2 fail before these two test fixes. Do not claim all checks green. Resolve dependency-cruiser zero-module scan, remaining Knip findings, mutmut sandbox mismatch, mutation results, container vulnerabilities and final E2E/Lighthouse. Owner must approve private seed/retention/storage and activate main ruleset. No live data fetch, main modification, merge or deployment performed.

---

# Session Handoff

Last Updated: 2026-11-27
Current Objective: F19 bounded admin review list completed and verified on current main (base 41345c9).
Blockers: None. Existing API still returns the first 25 rows; loaded/total text now makes this explicit.
Files changed: app/admin/page.tsx, app/api/admin/review/route.ts, src/server/queries.ts, src/components/uiLanguage.ts, feature_list.json, progress.md, session-handoff.md.
Recommended Next Step: User authorized commit and push to main. Complete publication and inspect normal CI; no live deployment result is claimed.

## F19 verification and workspace

- Review list matches the announcement panel's 384px maximum height and supports keyboard scrolling. The heading reports the full pending count, excluding hidden records/sources. Chinese/English loaded-versus-total text appears for capped results. Existing confidence/newest ordering, review guidance, sessions, and source visibility behavior are preserved.
- Full `./init.sh` passed with Git Bash and bundled Python: lint, typecheck, 42 Python tests, 21 Node integration tests, and coverage gates. Production build and all 15 current Playwright tests passed.
- Targeted authenticated browser check passed: API total, desktop/mobile height and keyboard scrolling, no horizontal page overflow, bilingual 25-of-42 display, and empty state.
- Integrated in `.worktrees/admin-review-scroll` on `codex/admin-review-scroll` from current main. Original checkout and unrelated edits remain preserved. The original checkout assigned this UI feature F15 before discovering newer remote history; current main already used F15, so the integrated feature is F19.
- No dependencies, source data, search, pagination, or review-resolution workflow changes.

## Previous handoff

Last Updated:2026-11-27
Current Objective:F18 Admin Authentication Hardening implementation complete with full local verification.
Blockers:None locally; inspect remote PR CI before merge. No merge/deploy authorized.
Files changed:src/server/admin-session.ts, admin.ts, observability.ts; app/api/admin/auth/{login,logout,session}/route.ts; app/admin/page.tsx; src/components/{adminSession.ts,SecurityOperations.tsx,uiLanguage.ts}; integration/E2E tests and fixtures; playwright.config.ts; scripts/check-node-coverage.mjs; package.json; init.sh; bilingual READMEs/operations docs; lifecycle records.
Recommended Next Step:Review the focused PR and remote CI. On a later approved deployment preserve existing ADMIN_TOKEN/ENABLE_API_OBSERVABILITY; Render RENDER_EXTERNAL_URL provides origin, custom domains may require ADMIN_APP_ORIGIN. Leave ADMIN_ALLOW_LOOPBACK_HTTP unset in production.

## F18 verification and limitations

- Based on latest main9933050; PR#20 merged and main CI succeeded. Worktree .worktrees/admin-auth on codex/admin-auth-hardening preserves original checkout changes.
- ./init.sh passed lint/typecheck,42 Python/21 Node tests,84.06%/86.51% coverage. Production build and15 Playwright tests passed. Lighthouse CI passed both pages.
- HttpOnly Strict cookies, explicit login/logout, opaque hashed sessions,30-minute idle/8-hour absolute expiry,32-session capacity, process-wide10-attempt/60s limiter, same-origin+custom-header CSRF. Existing security aggregate-v1 backups remain compatible.
- Sessions/limiter are intentionally volatile and single-process; rotations/restarts require login. Bounded auth audit has no individual attribution. Offline UI recheck bounded5s; server always enforces expiry. In-flight authorized maintenance may complete after logout.
- No original data/visibility rules changed, no live external ingestion/geocoding, merge or deployment.

## Previous handoff

# Session Handoff

Last Updated: 2026-11-27
Current Objective: F17 lightweight Phase 2 governance, keeping admin interface compact.
Recommended Next Step: review the PR and remote CI, then verify the deployed Security & Operations report. Retain official-record visibility unless independently justified.

## F17 candidate

- Changed: observability aggregation/recovery/audit, protected security route, hide operation action label, bilingual disclosure/review guidance, integration and browser tests, operations docs and lifecycle records.
- F16 PR #19 merged and both verify checks passed. F17 checks pending; local harness not executed through MCP. No live deployment, data changes or official PDF verification for individual examples.
- Limitations: aggregate history remains volatile; ended windows only, 24-hour recovery; operation events not attributable to individual operators and not restored; no automatic blocking or correction. Existing Render flags/token unchanged.

## Previous handoff

Last Updated: 2026-11-27
Current Objective: F16 integrated privacy-preserving API observability and resource guards.
Recommended Next Step: review the branch and final CI, then merge and enable the Render-owned flag only when approved.

## F16 candidate

- Changed: shared observability, admin auth/body helpers, public/admin route handlers, export helper and queries, Next headers, bilingual admin panel, tests/coverage config and documentation.
- Blockers: final remote CI pending; local harness not executed through MCP. No deployment or live observations. Per-process memory, handler-only coverage, no source attribution or durable backup.
- Existing database/seed/public fields unchanged. Existing production token remains valid; new optional feature flag defaults off.

## Previous handoff

Last Updated: 2026-11-17
Current Objective: complete F15 security fixes against remote main f575a94.
Recommended Next Step: review the security branch and CI results, then observe the first monthly publish and image build after merge.

## 2026-11-17 — Security audit fixes

- Changed: PDF import routes and scripts, SQLite seeding and reviewed-announcement handling, public queries and citation display, monthly/CI/deploy workflows, Node dependencies, verification fixtures, and operations documentation.
- Verified locally: `./init.sh`, production build, nine Chrome browser tests, Lighthouse on dashboard and admin, actionlint, disposable database migration, and `npm audit --json` (zero affected packages).
- Blockers: the development Windows Python 3.14 rejected the live Taipei certificate chain as missing a Subject Key Identifier. TLS verification stays enabled. The live monthly write job and deployment have yet to run with this branch.
- No corrections were asserted for individual announcements. Follow the reviewed announcement procedure in `docs/operations.md` for a confirmed withdrawal or replacement.

## 2026-11-05 — Tailwind PostCSS CI fix

- Source failure: CI run 39183485868, job 117840989954; lint, typecheck, unit/integration tests and coverage passed, but E2E failed during Next.js webpack compilation of CSS because Tailwind 4 was used as a direct PostCSS plugin.
- Changed: `postcss.config.js`, `app/globals.css`, `package.json`, `package-lock.json`, and this handoff plus `progress.md`.
- Installed `@tailwindcss/postcss` version 4.3.3, configured Tailwind v4 CSS imports, preserved the existing Tailwind configuration, and regenerated the lockfile without upgrading any previously locked package.
- Verification: a temporary GitHub Actions job for npm lockfile generation passed (run 41990250929); full PR #14 CI run 41990856174 passed install, lint, typecheck, unit/integration tests, coverage, E2E and Lighthouse. `./init.sh` was not run locally because the npm registry is inaccessible from the current environment; remote CI provides integration evidence.
- Runner compatibility: `ubuntu-latest` now resolves to Ubuntu 26.04, which cannot install Chromium with Playwright 1.60.0; `.github/workflows/ci.yml` is pinned to Ubuntu 24.04. E2E and Lighthouse passed afterward.
- Risk: data and business rules are unchanged; independent dependency-audit advisories remain separate work.

## Latest Fix

- The supplied GitHub Actions log shows that fetching/exporting reached verification: generated seeds had 2,422 records and 497 cache rows, while tests required 2,407 and 490. These frozen totals prevented publication of valid new data.
- `tests/unit/test_ingestion.py` now compares SQLite imports with the current payload and validates privacy, repeated-import idempotency, cache uniqueness, location membership, and mapped/not-found classification.
- Added a synthetic monthly-growth regression with 15 additional records and seven cache rows. Committed seed data and workflow behavior remain unchanged.
- `./init.sh` passed on 2026-10-06 with Git Bash as npm script shell and bundled Python 3.12: lint, typecheck, 30 Python tests, five Node integration tests, Python coverage 85.59%, Node line coverage 96.01%.
- Files changed: `tests/unit/test_ingestion.py`, `feature_list.json`, `progress.md`, `session-handoff.md`.
- No blocker for the local fix. The remote workflow has not been rerun from this session; existing dependency audit findings remain deferred.

## Project

- Taipei public drunk/drug driving repeat-offender educational dashboard.
- Production target: Render full-stack Next.js app at `https://publicsafetydashboard.onrender.com`.

## Current State

- Core F01-F07 implementation is complete.
- App uses Next.js App Router, TypeScript, Tailwind CSS, SQLite, Drizzle migrations, Python ingestion scripts, and Playwright/Lighthouse verification.
- Starter deploy data is bundled in `data/seed/initial_announcements.json` and seeded on Render startup only when the database is empty.
- Frontend supports Traditional Chinese by default and English via a persisted `localStorage` language toggle.
- Map view uses a ranked/searchable grouped-location explorer with scaled circles instead of showing every location as equal-density pins.
- Records API pagination is exposed in the frontend with a fixed page size, previous/next controls, and bilingual page summaries.
- The bundled 2,407-record starter dataset has 412 cached map coordinates so Render can show grouped locations without calling Nominatim.
- Monthly refresh now restores both committed seeds in temporary SQLite, imports only new eligible PDFs, publishes validated announcement data before map enrichment, and uses a bounded 25-query/16-second geocode batch.
- The geocode seed also preserves 78 documented historical `not_found` results without fake coordinates; exports of both seeds are byte-stable after a restore.
- Dashboard shows data freshness and rows needing review, and can export current public filters to CSV.
- Admin page can inspect review rows and hide/unhide sources or records by toggling `is_hidden`; it never deletes records.
- Code review fixes hardened CSV export, admin hide validation, source-based data freshness, and admin error handling.

## Start-Here Checklist

1. Run `./init.sh` for the baseline harness check.
2. Run `npm run lint`, `npm run typecheck`, and `npm test` before making behavioral changes.
3. For frontend/map changes, run `npm run test:e2e` with a supported Node runtime if local Node is below Next's required version.
4. Update `progress.md` with verification evidence and risks after meaningful changes.
5. Ignore `.omx/` runtime state changes unless the user specifically asks to inspect OMX state.

## Important Implementation Notes

- Public source record values should remain as published; do not translate names, locations, PDF titles, or source content.
- Shared bilingual UI copy and formatters live in `src/components/uiLanguage.ts`.
- Shared language toggle markup lives in `src/components/LanguageToggle.tsx`.
- Admin import endpoints require `x-admin-token` and reject missing or placeholder `ADMIN_TOKEN`.
- Geocoding must remain import-time only and send only location text.

## Current Known Risks

- `npm audit --audit-level=high` reports high vulnerabilities in dependencies, including `drizzle-orm`, transitive `effect`/Prisma tooling, and `tmp` through Lighthouse tooling. Several suggested fixes are breaking upgrades and need a dedicated dependency-upgrade pass.
- Local Playwright/Lighthouse runs may need elevated localhost permissions in the Codex sandbox.
- Local default Node may be older than Next requires. Use a Node runtime `>=20.9.0`; if switching Node versions locally, run `npm rebuild better-sqlite3` for that runtime before tests that touch SQLite.

## Blockers

- No active functional blocker.
- Known dependency audit findings remain deferred to a dedicated dependency-upgrade pass.
- Demo geocode coordinates are approximate visualization centroids, not authoritative location geocoding.
- The latest three announcement PDFs can introduce locations not covered by the existing 412 mapped coordinates; they remain safely unmapped until a location-only geocoding refresh is run.
- The new scheduled workflow and live Taipei DOT listing/PDF download have not yet been exercised on GitHub Actions; the first run needs inspection.
- Local `npm ci` on 2026-09-30 reported 28 dependency advisories (1 critical, 15 high, 9 moderate, 3 low). Dependency upgrades need a dedicated, separately verified pass.

## Files

- `.github/workflows/monthly-refresh.yml`, `.github/workflows/ci.yml`: scheduled refresh, generated-file commit, and explicit CI dispatch for bot commits.
- `scripts/refresh_monthly.py`, `scripts/crawl_sources.py`, `scripts/geocode_locations.py`: new-source import flow, year-agnostic semantic title matching, bounded incremental geocoding.
- `scripts/export_geocode_cache.py`, `scripts/seed_geocode_cache.py`, `data/seed/geocoded_locations.json`: deterministic durable mapped and not-found cache.
- `src/server/queries.ts`, `app/api/import/geocode/route.ts`, `src/components/uiLanguage.ts`: map cache reuse and safe admin geocode delay.
- `tests/unit/test_announcement_titles.py`, `tests/unit/test_geocode_incremental.py`, `tests/unit/test_monthly_refresh.py`, `tests/unit/test_ingestion.py`, `tests/integration/api_filters.test.mjs`: regression coverage.
- `README.md`, `docs/operations.md`, `feature_list.json`, `progress.md`: operating guidance and completion evidence.

- `src/components/Dashboard.tsx`: dashboard records pagination controls and page metadata.
- `src/components/uiLanguage.ts`: Traditional Chinese and English pagination copy.
- `tests/integration/api_filters.test.mjs`: direct API pagination offset regression.
- `e2e/dashboard-business-flow.spec.ts`: Traditional Chinese pagination UI regression.
- `e2e/interactive-qa.spec.ts`: English pagination UI regression.
- `AGENTS.md`, `feature_list.json`, `progress.md`, `session-handoff.md`: harness restart and evidence updates.
- `data/seed/geocoded_locations.json`: committed demo geocode cache for bundled starter locations.
- `README.md`, `README.zh-TW.md`, `docs/architecture*.md`, `docs/operations*.md`: consolidated architecture, deployment, testing, incident, and Render geocode-cache documentation.
- `tests/unit/test_ingestion.py`: geocode seed coverage and migrated SQLite insert regression.
- `src/server/queries.ts`: stats, export, review, source list, and hide/unhide helpers.
- `app/api/records/export.csv/route.ts`: filtered CSV export route.
- `app/api/admin/review/route.ts`, `app/api/admin/hide/route.ts`: token-protected admin review/correction routes.
- `app/admin/page.tsx`, `src/components/Dashboard.tsx`, `src/components/LocationMap.tsx`, `src/components/uiLanguage.ts`: publish-readiness UI additions.
- `docs/superpowers/plans/2026-06-10-publish-readiness-features.md`: implementation plan for this feature batch.
- `package-lock.json`: non-force audit fix updated transitive resolutions and Next resolved patch version to 16.2.9.

## Next Session

- `./init.sh` passed on 2026-09-30 with `NPM_CONFIG_SCRIPT_SHELL` set to Git Bash: 29 Python unit tests, 5 Node integration tests, lint, typecheck, and coverage. `npm run build` passed. Both seed exports matched after temporary DB migration and restore.
- Review the generated-file diff and first GitHub Actions run before assuming the remote Taipei DOT listing format is unchanged. A geocoder outage should leave announcement export publishable and be reported separately in the workflow summary.

- Start by checking `git status --short`.
- Ignore `.omx/` runtime state changes unless explicitly requested.
- Run `./init.sh` before publishing or merging; run `npm run test:e2e` separately when UI behavior changes.
- After deploy, open the Render URL, switch to the map tab, and verify the map shows grouped starter locations without running `/admin` geocoding.
- Use CI/Docker Node 22 for release confidence. Local Homebrew Node 23 can run tests, but one dev dependency warns that Node 23 is outside its preferred engine range.
- The bundled seed now has 94 regular PDF sources and 2,407 records through 115.08.26; it continues to exclude the separate `三次以上且設籍本市者` subtype.

## Completion Handoff Format

- Update `feature_list.json` when feature status or evidence changes.
- Append to `progress.md`:
  - What changed
  - Verification commands and outcomes
  - Remaining risks
  - Exact next action
