import { describe, expect, it } from "vitest";
import { getRepositories } from "@/lib/services";

describe("repositories (demo mode)", () => {
  const repos = getRepositories();

  it("reports demo mode", () => {
    expect(repos.mode).toBe("demo");
  });

  it("labels every business and city as demo data", async () => {
    const businesses = await repos.businesses.search({});
    const cities = await repos.cities.list();
    expect(businesses.length).toBeGreaterThan(0);
    for (const x of [...businesses, ...cities]) expect(x.provenance.origin).toBe("demo");
  });

  it("filters by query and city, case-insensitively", async () => {
    const byQuery = await repos.businesses.search({ query: "SWEET" });
    expect(byQuery.map((b) => b.name)).toEqual(["Sample Sweet House"]);
    const byCity = await repos.businesses.search({ cityId: "demo-city-singapore" });
    expect(byCity.every((b) => b.cityId === "demo-city-singapore")).toBe(true);
  });

  it("returns an empty list, not an error, when nothing matches", async () => {
    expect(await repos.businesses.search({ query: "zzzz-no-match" })).toEqual([]);
  });

  it("respects the limit and handles unknown ids", async () => {
    expect(await repos.businesses.search({ limit: 2 })).toHaveLength(2);
    expect(await repos.businesses.getById("nope")).toBeNull();
  });

  it("provides an English label for every category", async () => {
    for (const c of await repos.categories.list()) expect(c.labels.en).toBeTruthy();
  });
});
