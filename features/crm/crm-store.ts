import type { Ctx } from "@/lib/local/store";

/** Pipeline stages in order. */
export const STAGES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "interested", label: "Interested" },
  { id: "meeting", label: "Meeting" },
  { id: "proposal_sent", label: "Proposal Sent" },
  { id: "converted", label: "Converted" },
  { id: "rejected", label: "Rejected" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export type Consent = "unknown" | "given" | "declined";

export const stageLabel = (id: StageId) => STAGES.find((s) => s.id === id)?.label ?? id;

export interface Note { id: string; text: string; createdAt: string }
export interface Task { id: string; title: string; dueDate: string; done: boolean }
export interface Activity { id: string; at: string; text: string }

export interface Lead {
  id: string;
  name: string;
  businessName?: string;
  contact?: string;
  source?: string;
  stage: StageId;
  /** Has this person agreed to be contacted? VALI never contacts anyone itself. */
  consent: Consent;
  createdAt: string;
  notes: Note[];
  tasks: Task[];
  activity: Activity[];
}

export interface CrmDb {
  version: 1;
  leads: Lead[];
}

export const CRM_KEY = "vali.crm.v1";
export const EMPTY_CRM: CrmDb = Object.freeze({ version: 1, leads: [] }) as CrmDb;

const STAGE_IDS = new Set<string>(STAGES.map((s) => s.id));

export function parseCrm(raw: string | null): CrmDb {
  if (!raw) return EMPTY_CRM;
  try {
    const v = JSON.parse(raw) as Partial<CrmDb>;
    if (v?.version !== 1 || !Array.isArray(v.leads)) return EMPTY_CRM;
    const leads = v.leads.filter((l): l is Lead => Boolean(l) && typeof l.id === "string" && STAGE_IDS.has(l.stage));
    return { version: 1, leads: leads.map((l) => ({ ...l, notes: l.notes ?? [], tasks: l.tasks ?? [], activity: l.activity ?? [] })) };
  } catch {
    return EMPTY_CRM;
  }
}

export const serializeCrm = (db: CrmDb) => JSON.stringify(db);

const log = (lead: Lead, text: string, ctx: Ctx): Lead => ({
  ...lead,
  activity: [{ id: `act-${ctx.id()}`, at: ctx.now(), text }, ...lead.activity],
});

const mapLead = (db: CrmDb, id: string, fn: (l: Lead) => Lead): CrmDb => ({
  ...db,
  leads: db.leads.map((l) => (l.id === id ? fn(l) : l)),
});

export interface NewLead { name: string; businessName?: string; contact?: string; source?: string }

export function addLead(db: CrmDb, input: NewLead, ctx: Ctx): { db: CrmDb; lead: Lead } {
  const lead = log(
    { id: `lead-${ctx.id()}`, ...input, stage: "new", consent: "unknown", createdAt: ctx.now(), notes: [], tasks: [], activity: [] },
    "Lead created",
    ctx,
  );
  return { db: { ...db, leads: [lead, ...db.leads] }, lead };
}

export function moveStage(db: CrmDb, id: string, stage: StageId, ctx: Ctx): CrmDb {
  return mapLead(db, id, (l) => (l.stage === stage ? l : log({ ...l, stage }, `Moved ${stageLabel(l.stage)} → ${stageLabel(stage)}`, ctx)));
}

export function setConsent(db: CrmDb, id: string, consent: Consent, ctx: Ctx): CrmDb {
  const text = { unknown: "Consent reset to unknown", given: "Marked as agreed to be contacted", declined: "Marked as declined contact" }[consent];
  return mapLead(db, id, (l) => (l.consent === consent ? l : log({ ...l, consent }, text, ctx)));
}

export function addNote(db: CrmDb, id: string, text: string, ctx: Ctx): CrmDb {
  return mapLead(db, id, (l) => log({ ...l, notes: [{ id: `note-${ctx.id()}`, text, createdAt: ctx.now() }, ...l.notes] }, "Note added", ctx));
}

export function addTask(db: CrmDb, id: string, title: string, dueDate: string, ctx: Ctx): CrmDb {
  return mapLead(db, id, (l) => log({ ...l, tasks: [...l.tasks, { id: `task-${ctx.id()}`, title, dueDate, done: false }] }, `Task added: ${title}`, ctx));
}

export function toggleTask(db: CrmDb, leadId: string, taskId: string, ctx: Ctx): CrmDb {
  return mapLead(db, leadId, (l) => {
    const task = l.tasks.find((t) => t.id === taskId);
    if (!task) return l;
    const next = { ...l, tasks: l.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) };
    return log(next, task.done ? `Task reopened: ${task.title}` : `Task completed: ${task.title}`, ctx);
  });
}

export function removeLead(db: CrmDb, id: string): CrmDb {
  return { ...db, leads: db.leads.filter((l) => l.id !== id) };
}

// ---- selectors (pure) ----
export function countByStage(db: CrmDb): Record<StageId, number> {
  const out = Object.fromEntries(STAGES.map((s) => [s.id, 0])) as Record<StageId, number>;
  for (const l of db.leads) out[l.stage] += 1;
  return out;
}

export interface OpenTask { leadId: string; leadName: string; task: Task; overdue: boolean }

/** Open tasks across all leads, soonest first. `today` is YYYY-MM-DD in the user's local time. */
export function openTasks(db: CrmDb, today: string): OpenTask[] {
  return db.leads
    .flatMap((l) => l.tasks.filter((t) => !t.done).map((task) => ({ leadId: l.id, leadName: l.name, task, overdue: task.dueDate < today })))
    .sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate));
}

export function localToday(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
