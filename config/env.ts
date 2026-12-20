import { z } from "zod";

/**
 * Environment validation. Public variables are the only ones that may be used
 * in browser code. Server-only secrets are validated separately and must never
 * be imported from a client component.
 */
const emptyToUndefined = (v: unknown) => (v === "" ? undefined : v);

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.preprocess(emptyToUndefined, z.url().optional()),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.preprocess(emptyToUndefined, z.string().min(20).optional()),
  NEXT_PUBLIC_MAP_STYLE_URL: z.preprocess(emptyToUndefined, z.url().optional()),
  NEXT_PUBLIC_SITE_URL: z.preprocess(emptyToUndefined, z.url().optional()),
});

const serverSchema = z.object({
  SUPABASE_SECRET_KEY: z.preprocess(emptyToUndefined, z.string().min(20).optional()),
  AI_PROVIDER_API_KEY: z.preprocess(emptyToUndefined, z.string().min(10).optional()),
  OCR_PROVIDER_API_KEY: z.preprocess(emptyToUndefined, z.string().min(10).optional()),
});

export type PublicEnv = z.infer<typeof publicSchema>;
export type ServerEnv = z.infer<typeof serverSchema>;

type Source = Record<string, string | undefined>;

export function parsePublicEnv(source: Source): PublicEnv {
  const result = publicSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid public environment variables:\n${z.prettifyError(result.error)}\nSee docs/ENVIRONMENT.md.`,
    );
  }
  return result.data;
}

export function parseServerEnv(source: Source): ServerEnv {
  const result = serverSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid server environment variables:\n${z.prettifyError(result.error)}\nSee docs/ENVIRONMENT.md.`,
    );
  }
  return result.data;
}

/**
 * Next.js only inlines NEXT_PUBLIC_* variables when they are referenced
 * statically, so each one is listed explicitly here.
 */
export function getPublicEnv(): PublicEnv {
  return parsePublicEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_MAP_STYLE_URL: process.env.NEXT_PUBLIC_MAP_STYLE_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
}

export function isSupabaseConfigured(env: PublicEnv = getPublicEnv()): boolean {
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function isMapConfigured(env: PublicEnv = getPublicEnv()): boolean {
  return Boolean(env.NEXT_PUBLIC_MAP_STYLE_URL);
}
