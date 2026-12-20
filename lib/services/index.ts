import { createMockRepositories } from "./mock-repositories";
import type { Repositories } from "./types";

export type * from "./types";

/**
 * Single entry point for data access. UI code must call this and never import
 * mock data or Supabase directly.
 *
 * Phase 1: only the demo adapter exists. A Supabase adapter implementing the
 * same interfaces arrives in Phase 2; until then, even when Supabase variables
 * are set, the app stays in demo mode and says so.
 */
export function getRepositories(): Repositories {
  return createMockRepositories();
}
