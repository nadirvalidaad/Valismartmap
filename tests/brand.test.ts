import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { BRAND } from "@/config/brand";
import { MODULES, getModule } from "@/config/modules";
import { AUDIENCES } from "@/config/audiences";

const ROOT = path.resolve(__dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".next", ".git"].includes(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

describe("brand and module config", () => {
  it("uses the VALI SMART MAP name and the agreed tagline", () => {
    expect(BRAND.name).toBe("VALI SMART MAP");
    expect(BRAND.tagline).toBe("Discover Businesses. Understand Cities. Connect Opportunities.");
  });

  it("has unique slugs and VALI-prefixed names", () => {
    const slugs = MODULES.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const m of MODULES) expect(m.name.startsWith("VALI ")).toBe(true);
  });

  it("includes all five signature systems plus the AI agent", () => {
    for (const slug of ["mirror", "portal", "genome", "world-link", "time-machine", "ai"]) {
      expect(getModule(slug)?.group).toBe("signature");
    }
  });

  it("marks no module as live before it is built", () => {
    expect(MODULES.filter((m) => m.status === "live")).toHaveLength(0);
  });

  it("covers the four audiences with real routes", () => {
    expect(AUDIENCES).toHaveLength(4);
    for (const a of AUDIENCES) expect(getModule(a.href.slice(1))).toBeDefined();
  });

  it("leaves no trace of the old CITY PULSE / PULSE naming in the source", () => {
    const files = walk(ROOT).filter(
      (f) =>
        /\.(ts|tsx|css|md|sql|json|example)$/.test(f) &&
        !f.endsWith("package-lock.json") &&
        !f.endsWith("brand.test.ts") &&
        !f.endsWith("DEVELOPMENT_LOG.md"),
    );
    const offenders = files.filter((f) => /\bCITY PULSE\b|\bPULSE [A-Z]/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
