# Environment and Supabase setup

All variables are optional in Phase 1. Leave them blank and the app runs in labelled demo mode. Variables are validated in `config/env.ts`; invalid values fail fast with a clear message.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical site URL; required to generate Business Passport QR codes |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Publishable (anon-level) key; RLS protects data |
| `NEXT_PUBLIC_MAP_STYLE_URL` | public | MapLibre style JSON from a provider whose terms you accepted |
| `SUPABASE_SECRET_KEY` | **server only** | Privileged key. Never expose to the browser |
| `AI_PROVIDER_API_KEY` | server only | AI provider (not connected in Phase 1) |
| `OCR_PROVIDER_API_KEY` | server only | OCR provider (not connected in Phase 1) |

## Connecting Supabase (your action)

1. Create a project at supabase.com (Free plan is enough to start).
2. Project Settings > API: copy the project URL and publishable key into `.env.local`.
3. Apply `supabase/migrations/20261220000001_foundation.sql`: either `supabase link` + `supabase db push`, or paste the file into the SQL Editor.
4. Restart `npm run dev`.

Once both Supabase variables are set the app switches from demo data to the Supabase adapter. **Apply the migration first**, otherwise pages will show an error. The adapter has not been verified against a live project yet, and the tables start empty (no categories, cities or businesses), so insert categories and cities before expecting results.

## Maps

Tile providers have their own terms and often need keys. Pick one, accept its license, and set `NEXT_PUBLIC_MAP_STYLE_URL`. OpenStreetMap data requires attribution; the public OSM tile servers are not intended for production traffic.
