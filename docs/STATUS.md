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

## Completed (Phase 2b, demo mode, no database needed)
- `/business` landing, `/business/new` (validated form), `/business/mine` (owner dashboard: completeness, improvement suggestions, edit, delete, claim requests).
- "Request to claim" on every business page.
- All of it is stored in this browser's localStorage only (`lib/local`). It is labelled "Saved on this device" and in the UI says nothing is sent anywhere or reviewed. Claims are never granted automatically.
- Checked in headless Chrome at mobile size: validation messages, save, edit (completeness 42% to 50%), claim, persistence after reload, delete, no console errors.

## Completed (VALI CRM, demo mode)
- `/crm`: seven-stage pipeline (New, Contacted, Interested, Meeting, Proposal Sent, Converted, Rejected) with per-stage counts and filter.
- Leads with notes, tasks with due dates (overdue flagged), a per-lead activity history, and a consent field ("has this person agreed to be contacted?").
- VALI CRM never sends messages; it only records your own follow-ups. Data is stored in this browser only (`vali.crm.v1`).
- Checked in headless Chrome at mobile size: validation, add, stage move, consent, task, note, activity log, task completion, reload persistence, stage filter, delete; no console errors.

## Not completed
Multi-user workspaces, shared pipelines, workspace permissions, reminders as notifications, leads imported from VALI DISCOVER, export. (Need accounts/database.)

## Not completed (earlier phases)
Sign-in/auth and session proxy, real verification, shared/published businesses, business markers on the map (PostGIS read path), contact/hours columns in the schema. These need the database and are deferred until you decide to connect Supabase.

## Not completed (later phases)
Everything in Phases 2-8: real data, auth, map, business profiles/claims, PORTAL/OCR, MIRROR, WORLD LINK, CRM, community, TIME MACHINE, PWA manifest and icons, i18n, light theme.

## Blocked / needs you
- Supabase project + keys, then apply the migration (docs/ENVIRONMENT.md).
- Map tile provider choice (Phase 2).
- Decision on a real data source for the first city (e.g. owner-submitted, OpenStreetMap, licensed).

## Next milestone
VALI PORTAL (photo upload flow with a mock OCR provider and mandatory user confirmation), then Digital Presence Scanner / Opportunity Scout, then Community. Supabase connection is intentionally postponed until the owner asks for it.
