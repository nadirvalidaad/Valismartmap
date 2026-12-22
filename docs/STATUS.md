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

## Completed (VALI PORTAL, demo mode)
- `/portal`: optional photo (JPEG/PNG/WebP, max 8 MB, preview only, never uploaded), user types the sign text, keyword-based category suggestion with the matched words shown, name-similarity matching against demo records and this device's businesses (possible match / possible duplicate), mandatory confirmation checkbox, then "Create profile on this device" (unverified, not published).
- **OCR is not connected.** `features/portal/ocr.ts` defines the provider interface; the only implementation is manual entry and reports `connected: false`. A real provider needs server-side processing and explicit consent before an image leaves the device.
- Checked in headless Chrome with a real PNG upload: SVG rejected, preview, suggestions, duplicate flag, confirm gating, city validation, create, shows in dashboard, no-match message, and zero non-GET network requests (nothing uploaded).

## Completed (VALI INTELLIGENCE v0, demo mode)
- `/intelligence`: pick a business (demo records or ones saved on this device), then:
  - **Digital Presence Scanner**: 7 checks (website incl. https, phone, hours, description length, location, owner confirmation, freshness) with a prioritised "what to do next" list. It reads only the stored profile fields; it does **not** visit websites or social pages, and the page says so.
  - **Opportunity Scout**: transparent category-pairing rules (`features/intelligence/scout.ts`), each suggestion shown with its reason and a "Rule-based suggestion" label. Optional same-city filter. "Draft introduction" produces an editable text from known facts only (no contact details), with Copy; "Save to CRM" adds a lead (consent unknown) with the reason as a note. Nothing is ever sent.
- Checked in headless Chrome: scanner, scout result and reason, draft, clipboard copy, same-city empty state, save to CRM and lead visible in `/crm`, no-rule-match state, zero non-GET requests, no console errors.

## Completed (App / PWA)
- Installable PWA: manifest with shortcuts, generated icons (any, maskable, Apple touch), service worker, offline page, install button. Tested in headless Chrome against a production build: manifest and icons served, worker activated and controlling the page, visited pages load offline, unvisited pages show the offline screen. See `docs/ANDROID.md`.

## Not completed (App)
Real phone install and Lighthouse audit, hosting (needs your Vercel or similar account), Android APK/AAB, push notifications.

## Completed (VALI COMMUNITY, demo mode)
- `/community`: feed with type (question, recommendation, event, lost & found, local issue) and city filters; new post form (events need a date); comments; "Helpful" reaction; report with reason; moderation tab where reported content is hidden until you dismiss (restore) or remove it.
- Four clearly labelled "Sample post (demo)" posts; everything else is yours and stored on this device only. A warning appears if a post appears to contain a phone number or email.
- Checked in headless Chrome: filters, validation, event date rule, contact warning, post, helpful, comment, report, hide-while-reported, dismiss restores, reload persistence, zero non-GET requests, no console errors.

## Not completed (Community)
Real users/identities, shared feed across people, real moderators and audit log, City Missions, notifications, image attachments, threaded replies.

## Not completed
Business comparison, city reports, website/social checks (would need server-side fetching and respect for each site's terms), AI-written analysis.

## Not completed
Real OCR, image storage, ownership claim from a scanned sign (needs accounts), matching by location/phone.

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
Real hosting (Vercel) and a first APK run via GitHub Actions. Remaining planned modules: see config/modules.ts (status `planned`). Hosting on Vercel is the step that makes the app installable on a phone. Supabase connection is intentionally postponed until the owner asks for it.

## VALI MIRROR (preview, demo data)
- /mirror: per-city coverage (records, categories, localities, verification, freshness), "not found in checked sources" gaps, rule-based category explanation, all-cities comparison, limitations panel.
- Confidence label is a record-count heuristic only. Device-local businesses are not included. No live sources or AI.

## Business comparison (preview, demo data)
- /business/compare: pick up to 3 businesses (URL `?ids=`), side-by-side stored facts, differing rows flagged, missing = "Not available". No score or ranking by design.
- Device-local businesses are not included yet.

## VALI MARKETPLACE (preview, demo data)
- /marketplace: 6 fictional "Sample …" providers, filter by city/category/text, request a quote, My requests (withdraw/delete). Requests are saved on this device only; no provider receives them, no payments, no real quotes.

## Android APK build (set up, untested)
- `.github/workflows/android-apk.yml` + `mobile/` (Capacitor 7). Not run yet; no Android SDK in the dev environment.

## VALI WORLD LINK (preview, demo data)
- /world-link: search other cities/countries by wanted category (optional own category for an explained relevance reason), prepare an introduction draft from facts you type, approval-gated history (draft -> approved -> "I sent it myself"; closed).
- The app never sends anything. Translation-ready profiles are NOT built yet (only English labels used).

## VALI LEADS (preview, demo data)
- /leads: filter by city, category, keyword, verified-only, has-public-contact; every lead lists why it matched; saved lead lists with notes; CSV export of your own list (formula-injection guarded).
- Contacts appear only if already in a record. No scraping, enrichment or guessed contacts. Device-local businesses not included yet.
