import type { SupabaseClient } from "@supabase/supabase-js";
import type { Business, Category, City, Provenance } from "@/types/domain";
import type { Repositories } from "./types";

/**
 * Supabase adapter. NOT yet verified against a live database in this repo:
 * it follows supabase/migrations/20261220000001_foundation.sql. Known gaps:
 * business coordinates (PostGIS geography) are not read yet; contact fields
 * and hours have no columns yet.
 */
interface CityRow {
  id: string;
  name: string;
  country_code: string;
  time_zone: string;
  regions: { name: string } | null;
}
interface BusinessRow {
  id: string;
  name: string;
  category_slug: string;
  city_id: string;
  locality: string | null;
  verification: Business["verification"];
  origin: Exclude<Provenance["origin"], "demo">;
  last_checked_at: string | null;
  data_sources: { name: string; url: string | null; attribution_text: string | null } | null;
}

const BUSINESS_COLUMNS =
  "id,name,category_slug,city_id,locality,verification,origin,last_checked_at,data_sources(name,url,attribution_text)";

function toBusiness(r: BusinessRow): Business {
  return {
    id: r.id,
    name: r.name,
    categorySlug: r.category_slug,
    cityId: r.city_id,
    locality: r.locality ?? undefined,
    verification: r.verification,
    provenance: {
      origin: r.origin,
      lastCheckedAt: r.last_checked_at ?? undefined,
      source: r.data_sources
        ? { name: r.data_sources.name, url: r.data_sources.url ?? undefined, attribution: r.data_sources.attribution_text ?? undefined }
        : undefined,
    },
  };
}

function toCity(r: CityRow): City {
  return {
    id: r.id,
    name: r.name,
    region: r.regions?.name ?? "",
    countryCode: r.country_code,
    timeZone: r.time_zone,
    provenance: { origin: "verified" },
  };
}

/** Escape characters that have meaning inside a PostgREST ilike/or filter. */
function sanitizeTerm(term: string): string {
  return term.replace(/[%_,()\\*]/g, " ").trim();
}

export function createSupabaseRepositories(client: SupabaseClient): Repositories {
  return {
    mode: "live",
    businesses: {
      async search({ query, cityId, categorySlug, limit = 20 }) {
        let q = client.from("businesses").select(BUSINESS_COLUMNS).limit(Math.max(0, limit));
        if (cityId) q = q.eq("city_id", cityId);
        if (categorySlug) q = q.eq("category_slug", categorySlug);
        const term = query ? sanitizeTerm(query) : "";
        if (term) q = q.or(`name.ilike.%${term}%,locality.ilike.%${term}%`);
        const { data, error } = await q.returns<BusinessRow[]>();
        if (error) throw new Error(`Business search failed: ${error.message}`);
        return (data ?? []).map(toBusiness);
      },
      async getById(id) {
        const { data, error } = await client
          .from("businesses")
          .select(BUSINESS_COLUMNS)
          .eq("id", id)
          .maybeSingle<BusinessRow>();
        if (error) throw new Error(`Business lookup failed: ${error.message}`);
        return data ? toBusiness(data) : null;
      },
    },
    cities: {
      async list() {
        const { data, error } = await client
          .from("cities")
          .select("id,name,country_code,time_zone,regions(name)")
          .order("name")
          .returns<CityRow[]>();
        if (error) throw new Error(`City list failed: ${error.message}`);
        return (data ?? []).map(toCity);
      },
      async getById(id) {
        const { data, error } = await client
          .from("cities")
          .select("id,name,country_code,time_zone,regions(name)")
          .eq("id", id)
          .maybeSingle<CityRow>();
        if (error) throw new Error(`City lookup failed: ${error.message}`);
        return data ? toCity(data) : null;
      },
    },
    categories: {
      async list() {
        const { data, error } = await client.from("categories").select("slug,labels").order("slug");
        if (error) throw new Error(`Category list failed: ${error.message}`);
        return (data ?? []) as Category[];
      },
    },
  };
}
