# Status

## Completed (Phase 0 + 1)
- Repository inspected: it was empty.
- Next.js 16 + TypeScript + Tailwind 4 foundation, Vitest, env validation.
- VALI design tokens, buttons, cards, badges (status and data-origin), accessible responsive shell (sidebar on desktop, bottom nav + sheet on mobile).
- VALI HOME: global search with location selector, VALI AI entry (marked Planned), five signature systems, four audience paths, honest map state, coverage notice.
- Search page over demo data with empty/loading/error states.
- 16 planned module routes (honest placeholders), custom 404, error and loading states.
- Repository interfaces + demo adapter; Supabase client factories; foundation migration (not applied).

## Completed (Phase 2a)
- VALI DISCOVER: city and category filters over the repository layer, demo-data banner, empty state.
- Business detail page `/business/[id]`: provenance, source/last-checked, Business Genome completeness (computed only from existing fields), Business Passport QR (needs `NEXT_PUBLIC_SITE_URL`), disabled "Claim" button marked coming soon.
- VALI MAP: MapLibre GL JS map component, rendered only when `NEXT_PUBLIC_MAP_STYLE_URL` is set; honest "Not configured" state otherwise. **Untested against a real tile provider.**
- Supabase repository adapter (public, cookie-less, RLS-protected reads) selected automatically when Supabase variables are set. **Unit-tested with a stubbed client only; never run against a live database.**

## Not completed
Phase 2b (next): sign-in/auth and session proxy, business creation, claim and verification flow, owner dashboard, business markers on the map (PostGIS read path), contact/hours columns in the schema.

## Not completed (later phases)
Everything in Phases 2-8: real data, auth, map, business profiles/claims, PORTAL/OCR, MIRROR, WORLD LINK, CRM, community, TIME MACHINE, PWA manifest and icons, i18n, light theme.

## Blocked / needs you
- Supabase project + keys, then apply the migration (docs/ENVIRONMENT.md).
- Map tile provider choice (Phase 2).
- Decision on a real data source for the first city (e.g. owner-submitted, OpenStreetMap, licensed).

## Next milestone
Phase 2b: Supabase Auth, business creation + claim flow, owner dashboard, map markers. Needs a Supabase project with the migration applied.
