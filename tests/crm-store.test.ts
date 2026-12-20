import { describe, expect, it } from "vitest";
import {
  EMPTY_CRM, addLead, addNote, addTask, countByStage, localToday, moveStage, openTasks, parseCrm, removeLead, serializeCrm, setConsent, toggleTask, STAGES,
} from "@/features/crm/crm-store";
import { leadSchema, noteSchema, taskSchema } from "@/features/business/schema";

let n = 0;
const ctx = { id: () => `i${++n}`, now: () => "2026-12-20T10:00:00.000Z" };
const make = () => addLead(EMPTY_CRM, leadSchema.parse({ name: " Ravi ", contact: "" }), ctx);

describe("CRM store", () => {
  it("has the seven agreed stages in order", () => {
    expect(STAGES.map((s) => s.label)).toEqual(["New", "Contacted", "Interested", "Meeting", "Proposal Sent", "Converted", "Rejected"]);
  });

  it("creates leads in New with unknown consent and an activity record", () => {
    const { lead, db } = make();
    expect(lead.name).toBe("Ravi");
    expect(lead.stage).toBe("new");
    expect(lead.consent).toBe("unknown");
    expect(lead.activity.map((a) => a.text)).toEqual(["Lead created"]);
    expect(db.leads).toHaveLength(1);
    expect(EMPTY_CRM.leads).toHaveLength(0);
  });

  it("logs stage moves, and ignores a move to the same stage", () => {
    const { db, lead } = make();
    const moved = moveStage(db, lead.id, "meeting", ctx);
    expect(moved.leads[0].activity[0].text).toBe("Moved New → Meeting");
    expect(moveStage(moved, lead.id, "meeting", ctx).leads[0].activity).toHaveLength(2);
  });

  it("tracks consent changes without ever implying outreach", () => {
    const { db, lead } = make();
    const c = setConsent(db, lead.id, "given", ctx);
    expect(c.leads[0].consent).toBe("given");
    expect(c.leads[0].activity[0].text).toMatch(/agreed to be contacted/);
  });

  it("adds notes and tasks and toggles tasks", () => {
    const made = make();
    const lead = made.lead;
    let db = made.db;
    db = addNote(db, lead.id, "Called, call back Friday", ctx);
    db = addTask(db, lead.id, "Call back", "2026-12-25", ctx);
    const taskId = db.leads[0].tasks[0].id;
    expect(db.leads[0].notes).toHaveLength(1);
    db = toggleTask(db, lead.id, taskId, ctx);
    expect(db.leads[0].tasks[0].done).toBe(true);
    expect(db.leads[0].activity[0].text).toBe("Task completed: Call back");
    db = toggleTask(db, lead.id, taskId, ctx);
    expect(db.leads[0].tasks[0].done).toBe(false);
  });

  it("counts by stage and lists open tasks soonest first with overdue flags", () => {
    const made = make();
    const lead = made.lead;
    let db = made.db;
    const second = addLead(db, leadSchema.parse({ name: "Meena" }), ctx);
    db = second.db;
    db = addTask(db, lead.id, "later", "2026-12-30", ctx);
    db = addTask(db, second.lead.id, "old", "2026-12-01", ctx);
    db = moveStage(db, lead.id, "converted", ctx);
    expect(countByStage(db).converted).toBe(1);
    expect(countByStage(db).new).toBe(1);
    const open = openTasks(db, "2026-12-20");
    expect(open.map((o) => o.task.title)).toEqual(["old", "later"]);
    expect(open.map((o) => o.overdue)).toEqual([true, false]);
  });

  it("deletes leads and survives corrupt storage", () => {
    const { db, lead } = make();
    expect(removeLead(db, lead.id).leads).toHaveLength(0);
    expect(parseCrm(serializeCrm(db)).leads).toHaveLength(1);
    for (const bad of [null, "{", '{"version":1,"leads":5}', '{"version":9}']) expect(parseCrm(bad)).toBe(EMPTY_CRM);
    const dropped = parseCrm('{"version":1,"leads":[{"id":"x","stage":"bogus"}]}');
    expect(dropped.leads).toHaveLength(0);
  });

  it("formats local dates as YYYY-MM-DD", () => {
    expect(localToday(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("validates lead, note and task input", () => {
    expect(leadSchema.safeParse({ name: " " }).success).toBe(false);
    expect(noteSchema.safeParse({ text: "" }).success).toBe(false);
    expect(taskSchema.safeParse({ title: "x", dueDate: "tomorrow" }).success).toBe(false);
    expect(taskSchema.safeParse({ title: "x", dueDate: "2026-12-25" }).success).toBe(true);
  });
});
