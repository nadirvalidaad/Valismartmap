import { createClient } from "@supabase/supabase-js";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env";

/**
 * Cookie-less client for public, RLS-protected reads (cities, categories,
 * businesses). It never carries a user session, so it is safe to use in
 * statically prerendered code. User-specific reads use lib/supabase/server.ts.
 */
export function createSupabasePublicClient() {
  const env = getPublicEnv();
  if (!isSupabaseConfigured(env)) {
    throw new Error("Supabase is not configured. See docs/ENVIRONMENT.md.");
  }
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
