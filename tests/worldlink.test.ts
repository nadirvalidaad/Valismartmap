import { describe, expect, it } from "vitest";
import { CATEGORIES, DEMO_CITIES, DEMO_BUSINESSES } from "@/data/mock/demo-data";
import { EMPTY_WORLD, draftIntroduction, findCandidates, moveStatus, parseWorld, saveDraft, serializeWorld } from "@/features/worldlink/worldlink";

const ctx = { id: () => "1", now: () => "2026-12-22T00:00:00.000Z" };
const home = "demo-city-meerut";

describe("world link", () => {
  it("only returns other cities, flags cross-border, explains with complement rule", () => {
    const r = findCandidates({ homeCityId: home, seekCategory: "technology", ownCategory: "education" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((c) => c.business.cityId !== home)).toBe(true);
    expect(r[0].crossBorder).toBe(true);
    expect(r[0].reasons.join(" ")).toMatch(/software or IT/);
    expect(r[0].reasons.join(" ")).toMatch(/Not verified/);
  });
  it("respects target city and returns nothing for empty matches", () => {
    expect(findCandidates({ homeCityId: home, seekCategory: "technology", targetCityId: "demo-city-delhi" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES)).toEqual([]);
    expect(findCandidates({ homeCityId: home, seekCategory: "agriculture" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES)).toEqual([]);
  });
  it("draft uses only supplied facts", () => {
    const c = findCandidates({ homeCityId: home, seekCategory: "travel" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES)[0];
    const t = draftIntroduction({ senderName: "Asha", senderBusiness: "", purpose: "We want to list your tours.", candidate: c });
    expect(t).toContain("I am Asha.");
    expect(t).toContain(c.business.name);
    expect(t).toContain("We want to list your tours.");
  });
  it("approval gate: cannot skip draft -> sent", () => {
    const c = findCandidates({ homeCityId: home, seekCategory: "travel" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES)[0];
    let db = saveDraft(EMPTY_WORLD, c, "purpose here", "text", ctx);
    expect(db.items[0].status).toBe("draft");
    db = moveStatus(db, "opp-1", "sent_by_you", ctx);
    expect(db.items[0].status).toBe("draft");
    db = moveStatus(moveStatus(db, "opp-1", "approved", ctx), "opp-1", "sent_by_you", ctx);
    expect(db.items[0].status).toBe("sent_by_you");
    expect(moveStatus(moveStatus(db, "opp-1", "closed", ctx), "opp-1", "draft", ctx).items[0].status).toBe("closed");
  });
  it("parse is safe and round-trips", () => {
    expect(parseWorld("nope")).toBe(EMPTY_WORLD);
    const c = findCandidates({ homeCityId: home, seekCategory: "travel" }, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES)[0];
    const db = saveDraft(EMPTY_WORLD, c, "p", "t", ctx);
    expect(parseWorld(serializeWorld(db))).toEqual(db);
  });
});
