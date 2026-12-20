import { describe, expect, it } from "vitest";
import { findMatches, similarity, suggestName, tokenize } from "@/features/portal/text-match";
import { suggestCategories } from "@/features/portal/category-suggest";
import { validateImage } from "@/features/portal/image-validation";
import { manualEntryProvider } from "@/features/portal/ocr";
import { CATEGORIES, DEMO_BUSINESSES } from "@/data/mock/demo-data";

describe("text matching", () => {
  it("normalises case, punctuation, accents and stopwords", () => {
    expect(tokenize("  The  Sharma & Sons, Pvt. Ltd. ")).toEqual(["sharma", "sons"]);
    expect(tokenize("Café")).toEqual(["cafe"]);
  });

  it("scores identical names 1 and unrelated names 0", () => {
    expect(similarity("Sample Sweet House", "SAMPLE SWEET HOUSE")).toBe(1);
    expect(similarity("Sample Sweet House", "Auto Workshop")).toBe(0);
    expect(similarity("", "x")).toBe(0);
  });

  it("tolerates a one-letter typo in longer words only", () => {
    expect(similarity("Sample Sweat House", "Sample Sweet House")).toBe(1); // sweat vs sweet, length 5
    expect(similarity("Cat Shop", "Cot Shop")).toBeLessThan(1); // short words must match exactly
  });

  it("flags near-identical names as possible duplicates and partial overlaps as possible matches", () => {
    const dup = findMatches("Sample Sweet House", DEMO_BUSINESSES);
    expect(dup[0].business.id).toBe("demo-biz-1");
    expect(dup[0].kind).toBe("possible_duplicate");
    const partial = findMatches("Sweet House", DEMO_BUSINESSES);
    expect(partial[0].kind).toBe("possible_match");
  });

  it("returns nothing when no listing resembles the name", () => {
    expect(findMatches("Zebra Quantum Labs", DEMO_BUSINESSES)).toEqual([]);
  });

  it("restricts matches to the chosen city", () => {
    expect(findMatches("Sample Sweet House", DEMO_BUSINESSES, "demo-city-delhi")).toEqual([]);
  });

  it("suggests the first non-empty line as the name", () => {
    expect(suggestName("\n  SHARMA SWEETS \nSince 1990")).toBe("SHARMA SWEETS");
    expect(suggestName("   ")).toBe("");
  });
});

describe("category suggestion", () => {
  const slugs = CATEGORIES.map((c) => c.slug);
  it("ranks by matched keywords and reports why", () => {
    const [top] = suggestCategories("Sharma Sweets and Bakery", slugs);
    expect(top.slug).toBe("food-dining");
    expect(top.matched).toEqual(expect.arrayContaining(["sweets", "bakery"]));
  });
  it("returns no suggestion rather than guessing", () => {
    expect(suggestCategories("Zebra Quantum", slugs)).toEqual([]);
  });
  it("only suggests slugs that exist in the taxonomy", () => {
    expect(suggestCategories("Sharma Sweets", ["education"])).toEqual([]);
  });
});

describe("image validation and OCR honesty", () => {
  it("accepts common photo types and rejects others, empty and oversized files", () => {
    expect(validateImage({ type: "image/jpeg", size: 1000 }).ok).toBe(true);
    expect(validateImage({ type: "image/svg+xml", size: 1000 }).ok).toBe(false);
    expect(validateImage({ type: "application/pdf", size: 1000 }).ok).toBe(false);
    expect(validateImage({ type: "image/png", size: 0 }).ok).toBe(false);
    expect(validateImage({ type: "image/png", size: 9 * 1024 * 1024 }).ok).toBe(false);
  });
  it("the built-in provider is not connected and extracts nothing", async () => {
    expect(manualEntryProvider.connected).toBe(false);
    expect(await manualEntryProvider.extractText(new Blob(["x"]))).toEqual({});
  });
});
