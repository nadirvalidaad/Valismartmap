import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env";

/**
 * Server Supabase client bound to the request's cookies (publishable key,
 * user session, RLS applies). Call it only inside request-time code that is
 * wrapped in <Suspense>, since it reads cookies.
 *
 * The secret key is deliberately NOT used here. Privileged access, if ever
 * needed, belongs in a separate, audited server-only module.
 */
export async function createSupabaseServerClient() {
  const env = getPublicEnv();
  if (!isSupabaseConfigured(env)) {
    throw new Error("Supabase is not configured. See docs/ENVIRONMENT.md.");
  }
  const cookieStore = await cookies();
  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (items) => {
          try {
            items.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: cookies are read-only there.
          }
        },
      },
    },
  );
}
