import { isSupabaseConfigured } from "@/config/env";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createMockRepositories } from "./mock-repositories";
import { createSupabaseRepositories } from "./supabase-repositories";
import type { Repositories } from "./types";

export type * from "./types";

/**
 * Single entry point for data access. UI code must call this and never import
 * mock data or Supabase directly.
 *
 * Demo adapter unless Supabase variables are set. Live mode reads public,
 * RLS-protected tables and requires the foundation migration to be applied.
 * Live mode is not yet verified against a real project.
 */
export function getRepositories(): Repositories {
  if (isSupabaseConfigured()) return createSupabaseRepositories(createSupabasePublicClient());
  return createMockRepositories();
}
