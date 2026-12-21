import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import manifest from "@/app/manifest";

const PUBLIC = path.resolve(__dirname, "../public");

describe("PWA manifest", () => {
  const m = manifest();
  it("is installable: name, standalone display, start_url, scope", () => {
    expect(m.name).toBe("VALI SMART MAP");
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    expect(m.scope).toBe("/");
  });
  it("has 192 and 512 icons plus a maskable one, and every icon file exists", () => {
    const sizes = (m.icons ?? []).map((i) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect((m.icons ?? []).some((i) => i.purpose === "maskable")).toBe(true);
    for (const i of m.icons ?? []) expect(existsSync(path.join(PUBLIC, i.src))).toBe(true);
  });
  it("shortcuts point at real routes", () => {
    expect((m.shortcuts ?? []).map((s) => s.url)).toEqual(["/discover", "/business/new", "/crm", "/portal"]);
  });
});

describe("service worker", () => {
  const sw = readFileSync(path.join(PUBLIC, "sw.js"), "utf8");
  it("only handles same-origin GET requests", () => {
    expect(sw).toMatch(/req\.method !== "GET"/);
    expect(sw).toMatch(/url\.origin !== self\.location\.origin/);
  });
  it("precaches the offline page", () => {
    expect(sw).toContain('"/offline"');
  });
});
