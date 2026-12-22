# Development log

## 2026-12-20 — Rename and Phase 1
- Product renamed from its working title to **VALI SMART MAP**; module prefix changed to **VALI** (VALI MIRROR, VALI PORTAL, VALI BUSINESS GENOME, VALI WORLD LINK, VALI TIME MACHINE, VALI AI AGENT, ...). Tagline unchanged. The "VALI" prefix is an assumed choice and is easy to change in `config/`.
- Repo `nadirvalidaad/valismartmap` was empty; scaffolded with create-next-app (Next.js 16.5.3).
- Pinned `@types/node` to 22 to satisfy Vitest 5 peer requirements on Node 22.
- Fonts via the `geist` package (the scaffold's Google font loader needs network at build).
- Foundation migration written but deliberately not applied to any database.

## 2026-12-20 — Phase 2a
- Added DISCOVER, business detail + Genome completeness + Passport QR, MapLibre map (config-gated), Supabase adapter.
- Added `qrcode` (server-side SVG) and `maplibre-gl` (loaded lazily in a client component).
- Public reads use a cookie-less Supabase client so statically prerendered pages never touch cookies.
- `/business/[id]` pre-renders enumerable records; a placeholder id keeps the build valid when none can be listed.
- Business index `/business` is still a placeholder module page.

## 2026-12-20 — Phase 2b (demo mode)
- Decision (owner): build all functions first on demo/local data; connect Supabase later, when really needed.
- Added device-local store behind a small pure-function module (`lib/local/store.ts`) + `useSyncExternalStore` hook, zod schemas, forms, dashboard, claim panel.
- Fixed: a disabled placeholder `<option>` is excluded from FormData, which made empty selects report a confusing error; the placeholder is now selectable and validated.
- Test lesson: stale `next-server` processes survive `pkill -f "next start"`; kill `next-server` too before re-testing a new build.

## 2026-12-20 — VALI CRM (demo mode)
- Extracted `lib/local/create-store.ts` (generic localStorage store) and rebuilt the business store on it; CRM uses its own key so modules stay independent.
- CRM logic is pure (`features/crm/crm-store.ts`) and unit-tested; UI components only call it.

## 2026-12-20 — VALI PORTAL (demo mode)
- Chose not to fake OCR: a mock that invents text would simulate an integration. The provider interface exists; the user types the sign text.
- Matching is token-based Dice similarity with a one-letter typo tolerance for words of 5+ letters; thresholds 0.5 (possible match) and 0.85 (possible duplicate). These are heuristics and are labelled "text similarity", not identity.

## 2026-12-21 — VALI INTELLIGENCE v0 (demo mode)
- Scanner and Scout are deterministic rules, not AI. Every suggestion carries its reason; the UI labels them "Rule-based suggestion" and says they are not evidence of interest.
- Scout drafts are text only and use known facts; sending is always the user's own action.

## 2026-12-21 — App (PWA) and VALI COMMUNITY
- PWA added without a library to keep control over what is cached. Verified offline behaviour with Playwright (`context.set_offline`).
- Android packaging documented, not built (no hosted HTTPS address or signing key yet).
- Community moderation model: an open report hides the content; dismiss restores it; remove keeps it hidden. One open report per target.
- Lint rule `prefer-const` caught a test; fixed. Warning text for personal contact reworded to read naturally.

## 2026-12-21 — VALI MIRROR (demo mode)
- Coverage is pure functions (`features/mirror/coverage.ts`), server-rendered; city and category are URL params so views are linkable.
- Wording rule enforced by test: a gap is "not found in checked sources", never "does not exist".

## 2026-12-21 — Business comparison
- Selection lives in the URL so comparisons are linkable and server-rendered. A test guards against adding score/rank rows.
- Browser test lesson: wait for the clicked link's new state, not just networkidle, after client navigation.

## 2026-12-21 — MARKETPLACE and APK pipeline
- Marketplace follows the CRM/Community pattern (pure store + schema + tests). Providers are props, never stored as real.
- APK: SDK not installable here, so the build runs in GitHub Actions. The wrapper loads the hosted URL (server.url injected at build time from the workflow input); a bundled offline build is not possible because the app uses server rendering.

## 2026-12-22 — VALI WORLD LINK
- Status transitions are enforced in the pure store (no draft -> sent shortcut), tested. Result order is verified-first then alphabetical, deliberately not a score.

## 2026-12-22 — VALI LEADS
- "Explainable relevance" is implemented as the list of satisfied filters, not a hidden score.
- CSV cells starting with = + - @ are prefixed with ' so spreadsheets do not run them as formulas; tested.
- Browser-test lesson: a tab and an action button can share a label; select the button by excluding role=tab.
