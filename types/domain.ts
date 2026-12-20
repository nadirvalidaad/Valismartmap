/**
 * Provenance of a piece of information. The UI must always be able to show
 * which of these a value is, so users can tell facts from suggestions.
 */
export type DataOrigin =
  | "demo" // sample record shipped with the app; not real
  | "verified" // confirmed against a source or by the owner
  | "user_submitted"
  | "estimate"
  | "ai_generated";

export type VerificationStatus = "unverified" | "pending" | "verified";

export interface DataSourceRef {
  name: string;
  /** Attribution text required by the source license, if any. */
  attribution?: string;
  url?: string;
}

export interface Provenance {
  origin: DataOrigin;
  source?: DataSourceRef;
  /** ISO date the information was last checked; undefined = never checked. */
  lastCheckedAt?: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface City {
  id: string;
  name: string;
  /** Region / state name. */
  region: string;
  /** ISO 3166-1 alpha-2. */
  countryCode: string;
  timeZone: string;
  /** Approximate city centre, used only to position the map. */
  center?: LatLng;
  provenance: Provenance;
}

export interface Category {
  slug: string;
  /** Localised labels keyed by BCP-47 language tag. "en" is required. */
  labels: { en: string } & Record<string, string>;
}

export interface Business {
  id: string;
  name: string;
  categorySlug: string;
  cityId: string;
  locality?: string;
  location?: LatLng;
  /** Public contact details. Absent means "not yet available", never "none". */
  phone?: string;
  website?: string;
  openingHours?: string;
  description?: string;
  verification: VerificationStatus;
  /** True only when the owner has confirmed the profile. */
  ownerConfirmed?: boolean;
  provenance: Provenance;
}

export type DataMode = "demo" | "live";
