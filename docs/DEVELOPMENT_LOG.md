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
