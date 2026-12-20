import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env";

/** Browser Supabase client. Uses only the publishable key. */
export function createSupabaseBrowserClient() {
  const env = getPublicEnv();
  if (!isSupabaseConfigured(env)) {
    throw new Error("Supabase is not configured. See docs/ENVIRONMENT.md.");
  }
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
