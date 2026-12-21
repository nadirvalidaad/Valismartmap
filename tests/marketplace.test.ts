import { describe, expect, it } from "vitest";
import { SAMPLE_PROVIDERS } from "@/data/mock/marketplace";
import { EMPTY_MARKET, addRequest, deleteRequest, filterProviders, parseMarket, serializeMarket, withdrawRequest } from "@/features/marketplace/marketplace-store";
import { quoteSchema } from "@/features/marketplace/schema";

const ctx = { id: () => "1", now: () => "2026-12-21T00:00:00.000Z" };

describe("marketplace", () => {
  it("adds, withdraws and deletes requests, saved locally only", () => {
    const p = SAMPLE_PROVIDERS[0];
    const db = addRequest(EMPTY_MARKET, { provider: p, title: "Fix tap", details: "Kitchen tap leaks", budget: "" }, ctx);
    expect(db.requests[0]).toMatchObject({ id: "quote-1", providerName: p.name, status: "saved_locally", budget: undefined });
    expect(withdrawRequest(db, "quote-1").requests[0].status).toBe("withdrawn");
    expect(deleteRequest(db, "quote-1").requests).toHaveLength(0);
    expect(EMPTY_MARKET.requests).toHaveLength(0);
  });
  it("parses safely and round-trips", () => {
    expect(parseMarket("{bad")).toBe(EMPTY_MARKET);
    expect(parseMarket(JSON.stringify({ version: 2, requests: [] }))).toBe(EMPTY_MARKET);
    const db = addRequest(EMPTY_MARKET, { provider: SAMPLE_PROVIDERS[1], title: "Tuition", details: "Class 10 maths" }, ctx);
    expect(parseMarket(serializeMarket(db))).toEqual(db);
  });
  it("filters by city, category and text", () => {
    expect(filterProviders(SAMPLE_PROVIDERS, { cityId: "demo-city-delhi" }).map((p) => p.id)).toEqual(["prov-3", "prov-6"]);
    expect(filterProviders(SAMPLE_PROVIDERS, { categorySlug: "education" })).toHaveLength(1);
    expect(filterProviders(SAMPLE_PROVIDERS, { query: "TYRE" }).map((p) => p.id)).toEqual(["prov-3"]);
    expect(filterProviders(SAMPLE_PROVIDERS, { query: "zzz" })).toEqual([]);
  });
  it("validates the form", () => {
    expect(quoteSchema.safeParse({ title: "a", details: "short" }).success).toBe(false);
    expect(quoteSchema.safeParse({ title: "Fix tap", details: "Kitchen tap leaks badly" }).success).toBe(true);
  });
  it("all sample providers are labelled fictional", () => {
    expect(SAMPLE_PROVIDERS.every((p) => p.name.startsWith("Sample ") && /Fictional/.test(p.summary))).toBe(true);
  });
});
