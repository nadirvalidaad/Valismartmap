import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseRepositories } from "@/lib/services/supabase-repositories";

/** Minimal chainable stub of the PostgREST query builder. */
function stubClient(result: { data: unknown; error: { message: string } | null }) {
  const calls: Array<[string, unknown[]]> = [];
  const builder: Record<string, unknown> = {};
  for (const m of ["select", "limit", "eq", "or", "order"]) {
    builder[m] = (...args: unknown[]) => {
      calls.push([m, args]);
      return builder;
    };
  }
  builder.returns = () => Promise.resolve(result);
  builder.maybeSingle = () => Promise.resolve(result);
  builder.then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  const from = vi.fn(() => builder);
  return { client: { from } as unknown as SupabaseClient, calls, from };
}

describe("supabase repositories (stubbed client, not a live database)", () => {
  it("reports live mode and maps rows to domain objects", async () => {
    const { client } = stubClient({
      data: [{ id: "1", name: "A", category_slug: "food-dining", city_id: "c", locality: null, verification: "verified", origin: "verified", last_checked_at: "2026-12-01", data_sources: { name: "Src", url: null, attribution_text: "© Src" } }],
      error: null,
    });
    const repos = createSupabaseRepositories(client);
    expect(repos.mode).toBe("live");
    const [b] = await repos.businesses.search({});
    expect(b.provenance.source?.attribution).toBe("© Src");
    expect(b.provenance.lastCheckedAt).toBe("2026-12-01");
  });

  it("strips filter metacharacters from the search term", async () => {
    const { client, calls } = stubClient({ data: [], error: null });
    await createSupabaseRepositories(client).businesses.search({ query: "a%,b)(c" });
    const or = calls.find(([m]) => m === "or");
    const filter = String(or?.[1][0]);
    expect(filter).toBe("name.ilike.%a  b  c%,locality.ilike.%a  b  c%");
  });

  it("surfaces errors instead of returning empty data", async () => {
    const { client } = stubClient({ data: null, error: { message: "relation does not exist" } });
    await expect(createSupabaseRepositories(client).businesses.search({})).rejects.toThrow(/relation does not exist/);
  });
});
