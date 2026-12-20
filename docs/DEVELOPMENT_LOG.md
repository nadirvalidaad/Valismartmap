# Development log

## 2026-12-20 — Rename and Phase 1
- Product renamed from its working title to **VALI SMART MAP**; module prefix changed to **VALI** (VALI MIRROR, VALI PORTAL, VALI BUSINESS GENOME, VALI WORLD LINK, VALI TIME MACHINE, VALI AI AGENT, ...). Tagline unchanged. The "VALI" prefix is an assumed choice and is easy to change in `config/`.
- Repo `nadirvalidaad/valismartmap` was empty; scaffolded with create-next-app (Next.js 16.5.3).
- Pinned `@types/node` to 22 to satisfy Vitest 5 peer requirements on Node 22.
- Fonts via the `geist` package (the scaffold's Google font loader needs network at build).
- Foundation migration written but deliberately not applied to any database.
