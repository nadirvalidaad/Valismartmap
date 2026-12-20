-- VALI SMART MAP — migration 0001: foundation
-- Scope: geography, profiles/roles, categories, data sources, businesses.
-- NOT applied to any live database yet. Review, then apply with the Supabase CLI
-- (`supabase db push`) or paste into the Supabase SQL Editor. See docs/ENVIRONMENT.md.
-- Later phases add claims, reviews, community, CRM, AI usage etc. as separate migrations.

create extension if not exists postgis with schema extensions;

-- ---------------------------------------------------------------- enums
create type public.app_role as enum ('admin', 'moderator');
create type public.verification_status as enum ('unverified', 'pending', 'verified');
create type public.data_origin as enum ('verified', 'user_submitted', 'estimate', 'ai_generated');
-- Note: 'demo' is intentionally NOT a database value. Sample data lives only in app code.

-- ---------------------------------------------------------------- authorization helper
-- Roles live in a table that users cannot write. Never use user-editable
-- metadata (raw_user_meta_data) for authorization.
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;

create policy "users read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));
-- No insert/update/delete policies: roles are managed only by trusted server code.

create function public.has_role(required public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required
  );
$$;
revoke all on function public.has_role(public.app_role) from public, anon;
grant execute on function public.has_role(public.app_role) to authenticated;

-- ---------------------------------------------------------------- geography
create table public.countries (
  code char(2) primary key check (code = upper(code)), -- ISO 3166-1 alpha-2
  name text not null,
  default_currency char(3),                             -- ISO 4217
  default_locale text                                   -- BCP-47
);

create table public.regions (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references public.countries (code),
  name text not null,
  unique (country_code, name)
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  region_id uuid references public.regions (id),
  country_code char(2) not null references public.countries (code),
  name text not null,
  time_zone text not null,                              -- IANA, e.g. Asia/Kolkata
  center extensions.geography(Point, 4326),
  unique (country_code, region_id, name)
);
create index cities_center_idx on public.cities using gist (center);
create index cities_country_idx on public.cities (country_code);

alter table public.countries enable row level security;
alter table public.regions enable row level security;
alter table public.cities enable row level security;

-- Reference geography is public to read; only admins may change it.
create policy "public read countries" on public.countries for select using (true);
create policy "public read regions" on public.regions for select using (true);
create policy "public read cities" on public.cities for select using (true);
create policy "admin write countries" on public.countries for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admin write regions" on public.regions for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admin write cities" on public.cities for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  locale text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "users read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "users insert own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "admins read profiles" on public.profiles
  for select to authenticated using (public.has_role('admin'));

-- ---------------------------------------------------------------- categories
create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  parent_slug text references public.categories (slug),
  labels jsonb not null check (labels ? 'en')           -- {"en": "...", "hi": "..."}
);
alter table public.categories enable row level security;
create policy "public read categories" on public.categories for select using (true);
create policy "admin write categories" on public.categories for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ---------------------------------------------------------------- data sources
create table public.data_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  url text,
  license text,
  attribution_required boolean not null default false,
  attribution_text text,
  created_at timestamptz not null default now()
);
alter table public.data_sources enable row level security;
create policy "public read data sources" on public.data_sources for select using (true);
create policy "admin write data sources" on public.data_sources for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ---------------------------------------------------------------- businesses
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  category_slug text not null references public.categories (slug),
  city_id uuid not null references public.cities (id),
  locality text,
  location extensions.geography(Point, 4326),
  owner_id uuid references auth.users (id) on delete set null,
  verification public.verification_status not null default 'unverified',
  origin public.data_origin not null default 'user_submitted',
  source_id uuid references public.data_sources (id),
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index businesses_location_idx on public.businesses using gist (location);
create index businesses_city_idx on public.businesses (city_id);
create index businesses_category_idx on public.businesses (category_slug);
create index businesses_owner_idx on public.businesses (owner_id);

alter table public.businesses enable row level security;

create policy "public read businesses" on public.businesses for select using (true);

-- Signed-in users may submit a business as themselves, always unverified.
create policy "users submit businesses" on public.businesses
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and verification = 'unverified'
    and origin = 'user_submitted'
  );

create policy "owners update own business" on public.businesses
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "admins manage businesses" on public.businesses
  for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- Owners must not be able to verify themselves or rewrite provenance:
-- restrict which columns the `authenticated` role may update.
revoke update on public.businesses from authenticated;
grant update (name, category_slug, city_id, locality, location) on public.businesses to authenticated;
-- Admin changes to verification/origin/source go through trusted server code (secret key).

create function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger businesses_touch_updated_at
  before update on public.businesses
  for each row execute function public.touch_updated_at();
