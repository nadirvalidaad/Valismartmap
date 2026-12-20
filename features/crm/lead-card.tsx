"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { browserCtx } from "@/lib/local/create-store";
import { fieldErrors, noteSchema, taskSchema } from "@/features/business/schema";
import { STAGES, addNote, addTask, moveStage, removeLead, setConsent, toggleTask, type Consent, type Lead, type StageId } from "./crm-store";
import { mutateCrm } from "./use-crm";

const CONSENT_LABEL: Record<Consent, string> = { unknown: "Consent unknown", given: "Agreed to be contacted", declined: "Declined contact" };

export function LeadCard({ lead, today }: { lead: Lead; today: string }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [noteErr, setNoteErr] = useState<Record<string, string>>({});
  const [taskErr, setTaskErr] = useState<Record<string, string>>({});

  function onNote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = noteSchema.safeParse(Object.fromEntries(new FormData(form).entries()));
    if (!parsed.success) return setNoteErr(fieldErrors(parsed.error));
    mutateCrm((db) => addNote(db, lead.id, parsed.data.text, browserCtx));
    setNoteErr({});
    form.reset();
  }

  function onTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = taskSchema.safeParse(Object.fromEntries(new FormData(form).entries()));
    if (!parsed.success) return setTaskErr(fieldErrors(parsed.error));
    mutateCrm((db) => addTask(db, lead.id, parsed.data.title, parsed.data.dueDate, browserCtx));
    setTaskErr({});
    form.reset();
  }

  const panelId = `lead-${lead.id}`;
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-medium">{lead.name}</h3>
          <p className="text-sm text-ink-muted">{[lead.businessName, lead.contact, lead.source].filter(Boolean).join(" · ") || "No details added"}</p>
        </div>
        <Badge tone={lead.consent === "given" ? "signal" : lead.consent === "declined" ? "caution" : "neutral"}>{CONSENT_LABEL[lead.consent]}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-52">
          <SelectField id={`stage-${lead.id}`} label="Stage" value={lead.stage} onChange={(e) => mutateCrm((db) => moveStage(db, lead.id, e.target.value as StageId, browserCtx))}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </SelectField>
        </div>
        <Button variant="secondary" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
          {open ? "Hide details" : `Details (${lead.notes.length} notes, ${lead.tasks.filter((t) => !t.done).length} open tasks)`}
        </Button>
      </div>

      {open && (
        <div id={panelId} className="mt-5 flex flex-col gap-6 border-t border-line pt-5">
          <div className="max-w-xs">
            <SelectField id={`consent-${lead.id}`} label="Has this person agreed to be contacted?" value={lead.consent} hint="Record only what they told you. VALI never sends messages." onChange={(e) => mutateCrm((db) => setConsent(db, lead.id, e.target.value as Consent, browserCtx))}>
              <option value="unknown">Unknown</option>
              <option value="given">Yes, agreed</option>
              <option value="declined">No, declined</option>
            </SelectField>
          </div>

          <section aria-label="Tasks">
            <h4 className="text-sm font-semibold">Tasks and reminders</h4>
            <ul className="mt-2 space-y-1">
              {lead.tasks.length === 0 && <li className="text-sm text-ink-muted">No tasks yet.</li>}
              {lead.tasks.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <input id={`t-${t.id}`} type="checkbox" checked={t.done} onChange={() => mutateCrm((db) => toggleTask(db, lead.id, t.id, browserCtx))} className="size-4 accent-[var(--color-signal-400)]" />
                  <label htmlFor={`t-${t.id}`} className={t.done ? "text-ink-faint line-through" : ""}>{t.title}</label>
                  <span className={!t.done && t.dueDate < today ? "text-danger-400" : "text-ink-faint"}>
                    {t.dueDate}{!t.done && t.dueDate < today ? " (overdue)" : ""}
                  </span>
                </li>
              ))}
            </ul>
            <form onSubmit={onTask} noValidate className="mt-3 grid gap-3 sm:grid-cols-[1fr_11rem_auto] sm:items-end">
              <TextField id={`title-${lead.id}`} name="title" label="New task" error={taskErr.title} />
              <TextField id={`due-${lead.id}`} name="dueDate" label="Due date" type="date" min={today} error={taskErr.dueDate} />
              <Button type="submit" variant="secondary">Add task</Button>
            </form>
          </section>

          <section aria-label="Notes">
            <h4 className="text-sm font-semibold">Notes</h4>
            <form onSubmit={onNote} noValidate className="mt-2 flex flex-col gap-3">
              <TextArea id={`note-${lead.id}`} name="text" label="Add a note" error={noteErr.text} />
              <div><Button type="submit" variant="secondary">Save note</Button></div>
            </form>
            <ul className="mt-3 space-y-2">
              {lead.notes.map((n) => (
                <li key={n.id} className="rounded-md bg-midnight-800 px-3 py-2 text-sm">
                  <p className="whitespace-pre-wrap">{n.text}</p>
                  <p className="mt-1 text-xs text-ink-faint">{new Date(n.createdAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Activity">
            <h4 className="text-sm font-semibold">Activity</h4>
            <ol className="mt-2 space-y-1 text-sm text-ink-muted">
              {lead.activity.map((a) => (
                <li key={a.id}><span className="text-ink-faint">{new Date(a.at).toLocaleString()}</span> · {a.text}</li>
              ))}
            </ol>
          </section>

          <div className="flex gap-3 border-t border-line pt-4">
            {confirming ? (
              <>
                <Button onClick={() => mutateCrm((db) => removeLead(db, lead.id))} className="bg-danger-400 hover:bg-danger-400/80">Yes, delete lead</Button>
                <Button variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
              </>
            ) : (
              <Button variant="ghost" onClick={() => setConfirming(true)}>Delete lead</Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
