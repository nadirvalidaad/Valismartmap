# Architecture

## Stack (verified against current releases, 2026-12-20)

Next.js 16 (App Router, Cache Components, Proxy) · React 19 · TypeScript 5 · Tailwind CSS 4 · Zod 4 · Supabase (`@supabase/ssr`) · Vitest · Geist fonts (bundled, no external font request) · Lucide icons.

MapLibre GL JS is **not installed yet**: no map is rendered in Phase 1 and no fake map is shown. It is added in Phase 2 with a configured tile provider.

## Layout

| Path | Purpose |
|---|---|
| `app/` | Routes only. `app/(modules)/[module]` renders every planned module from config. |
| `components/ui`, `components/layout` | Design-system primitives, app shell, navigation |
| `features/<name>` | Feature UI and logic (home, search, modules; later map, business, crm, ...) |
| `config/` | Brand, module registry, audiences, environment validation |
| `lib/services` | Repository interfaces + adapters. UI only calls `getRepositories()` |
| `lib/supabase` | Browser and server clients (publishable key only) |
| `data/mock` | Demo data. Every record is fictional and labelled |
| `types/` | Shared domain types, including data provenance |
| `supabase/migrations` | Version-controlled SQL, the source of truth for the database |
| `tests/` | Vitest suites |

Deviation from the suggested structure: `features/` replaces per-module top-level folders and `config/` holds the module registry, so adding a module is one registry entry plus a feature folder.

## Key decisions

- **Naming**: all product and module names come from `config/brand.ts` and `config/modules.ts`. A test fails if the old working-title naming reappears.
- **Repository pattern**: `Repositories` interfaces let demo data and Supabase be swapped without UI changes. Only the demo adapter exists; the app reports `mode: "demo"` and never claims a live database.
- **Provenance everywhere**: every record carries `origin`, optional source and `lastCheckedAt`. `OriginBadge` shows it in the UI. `demo` is not a database enum value, so sample data cannot be stored as real.
- **Honest empty states**: "Not found in checked sources", never "does not exist".
- **Security**: RLS enabled on every table in the migration; roles live in a user-unwritable table checked by a `security definer` function; owners cannot update `verification`/`origin` (column grants); secret key is never imported by browser code.
- **Cache Components**: enabled by the Next.js 16 scaffold. Pages using `searchParams` or cookies must sit inside `<Suspense>` (see `app/search/page.tsx`).
- **Design**: dark-first only for now (tokens in `app/globals.css`). A light theme is deferred.

## App shell and offline (PWA)
`app/manifest.ts` (Next metadata route), `public/sw.js` (hand-written, no library), `components/pwa/*`. The worker handles only same-origin GET requests and caches no user data (user data is in localStorage). It is registered in production builds only so development never serves stale files. Bump `VERSION` in `sw.js` to invalidate caches when its strategy changes.

## Device-local demo modules
Business, CRM, Community, Portal and Intelligence persist through `lib/local/create-store.ts` (one localStorage key per module: `vali.demo.v1`, `vali.crm.v1`, `vali.community.v1`). Logic is pure and unit-tested; UI only calls it. These stores are the seam where Supabase repositories replace local state later.
