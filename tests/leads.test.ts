import { describe, expect, it } from "vitest";
import { CATEGORIES, DEMO_BUSINESSES, DEMO_CITIES } from "@/data/mock/demo-data";
import { EMPTY_LEADS, addLead, createList, deleteList, findLeads, listToCsv, parseLeads, removeLead, serializeLeads, setNote } from "@/features/leads/leads";

let n = 0;
const ctx = { id: () => String(++n), now: () => "2026-12-22T00:00:00.000Z" };
const find = (c: Parameters<typeof findLeads>[0]) => findLeads(c, DEMO_BUSINESSES, DEMO_CITIES, CATEGORIES);

describe("leads", () => {
  it("filters and explains every match", () => {
    const r = find({ cityId: "demo-city-meerut", categorySlug: "education" });
    expect(r.map((l) => l.business.id)).toEqual(["demo-biz-2"]);
    expect(r[0].reasons).toEqual(["In Meerut.", "Category is Education."]);
  });
  it("keyword, verified-only and contact filters are hard filters", () => {
    expect(find({ keyword: "workshop" })).toHaveLength(1);
    expect(find({ verifiedOnly: true })).toEqual([]);
    expect(find({ hasPublicContact: true }).every((l) => l.contact.phone || l.contact.website)).toBe(true);
  });
  it("no filters lists everything with an honest reason, contact never invented", () => {
    const r = find({});
    expect(r).toHaveLength(DEMO_BUSINESSES.length);
    expect(r[0].reasons[0]).toMatch(/No filters set/);
    for (const l of r) expect(l.contact.phone).toBe(l.business.phone);
  });
  it("lists: create (validated), add without duplicates, note, remove, delete", () => {
    expect(createList(EMPTY_LEADS, " a ", ctx)).toBe(EMPTY_LEADS);
    let db = createList(EMPTY_LEADS, "Tutors", ctx);
    const id = db.lists[0].id;
    const lead = find({ categorySlug: "education" })[0];
    db = addLead(addLead(db, id, lead, ctx), id, lead, ctx);
    expect(db.lists[0].leads).toHaveLength(1);
    db = setNote(db, id, lead.business.id, "call after Diwali");
    expect(db.lists[0].leads[0].note).toBe("call after Diwali");
    expect(removeLead(db, id, lead.business.id).lists[0].leads).toHaveLength(0);
    expect(deleteList(db, id).lists).toHaveLength(0);
  });
  it("parse is safe and round-trips", () => {
    expect(parseLeads("x")).toBe(EMPTY_LEADS);
    const db = createList(EMPTY_LEADS, "A list", ctx);
    expect(parseLeads(serializeLeads(db))).toEqual(db);
  });
  it("CSV escapes quotes/commas and blocks formula injection", () => {
    let db = createList(EMPTY_LEADS, "Export list", ctx);
    const id = db.lists[0].id;
    db = addLead(db, id, find({ categorySlug: "education" })[0], ctx);
    db = setNote(db, id, "demo-biz-2", '=HYPERLINK("http://x"),"hi"');
    const csv = listToCsv(db.lists[0]);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Name,City,Category,Phone,Website,Why listed,Your note");
    expect(lines[1]).toContain(`"'=HYPERLINK(""http://x""),""hi"""`);
  });
});
