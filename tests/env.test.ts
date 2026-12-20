import { describe, expect, it } from "vitest";
import { isMapConfigured, isSupabaseConfigured, parsePublicEnv, parseServerEnv } from "@/config/env";

describe("environment validation", () => {
  it("accepts an empty environment (demo mode)", () => {
    const env = parsePublicEnv({});
    expect(isSupabaseConfigured(env)).toBe(false);
    expect(isMapConfigured(env)).toBe(false);
  });

  it("treats empty strings as unset", () => {
    const env = parsePublicEnv({ NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_MAP_STYLE_URL: "" });
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
  });

  it("requires both Supabase variables to count as configured", () => {
    const urlOnly = parsePublicEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" });
    expect(isSupabaseConfigured(urlOnly)).toBe(false);
    const both = parsePublicEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "x".repeat(30),
    });
    expect(isSupabaseConfigured(both)).toBe(true);
  });

  it("rejects malformed URLs with a pointer to the docs", () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SUPABASE_URL: "not-a-url" })).toThrow(/docs\/ENVIRONMENT\.md/);
  });

  it("validates server variables separately", () => {
    expect(parseServerEnv({}).SUPABASE_SECRET_KEY).toBeUndefined();
    expect(() => parseServerEnv({ SUPABASE_SECRET_KEY: "short" })).toThrow();
  });
});
