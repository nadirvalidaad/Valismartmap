"use client";

import { useState } from "react";
import { CalendarClock, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LocalNotice } from "@/features/business/local-notice";
import { cn } from "@/lib/utils/cn";
import { STAGES, countByStage, localToday, openTasks, type StageId } from "./crm-store";
import { LeadCard } from "./lead-card";
import { LeadForm } from "./lead-form";
import { useCrm } from "./use-crm";

export function CrmBoard() {
  const db = useCrm();
  const [stage, setStage] = useState<StageId | "all">("all");
  const [adding, setAdding] = useState(false);
  const today = localToday();
  const counts = countByStage(db);
  const tasks = openTasks(db, today);
  const leads = stage === "all" ? db.leads : db.leads.filter((l) => l.stage === stage);

  const chip = (active: boolean) =>
    cn("inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm", active ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink");

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <p className="text-sm text-ink-muted">VALI CRM only records your own follow-ups. It never sends messages or contacts anyone.</p>

      <nav aria-label="Pipeline stages" className="flex flex-wrap gap-2">
        <button type="button" className={chip(stage === "all")} aria-pressed={stage === "all"} onClick={() => setStage("all")}>
          All <span className="tabular-nums text-ink-faint">{db.leads.length}</span>
        </button>
        {STAGES.map((s) => (
          <button key={s.id} type="button" className={chip(stage === s.id)} aria-pressed={stage === s.id} onClick={() => setStage(s.id)}>
            {s.label} <span className="tabular-nums text-ink-faint">{counts[s.id]}</span>
          </button>
        ))}
      </nav>

      {tasks.length > 0 && (
        <Card>
          <h2 className="flex items-center gap-2 text-sm font-semibold"><CalendarClock size={16} aria-hidden="true" className="text-signal-400" /> Open tasks</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {tasks.slice(0, 8).map((o) => (
              <li key={o.task.id} className="flex flex-wrap gap-x-2">
                <span>{o.task.title}</span>
                <span className="text-ink-muted">· {o.leadName}</span>
                <span className={o.overdue ? "text-danger-400" : "text-ink-faint"}>{o.task.dueDate}{o.overdue ? " (overdue)" : ""}</span>
              </li>
            ))}
          </ul>
          {tasks.length > 8 && <p className="mt-2 text-xs text-ink-faint">and {tasks.length - 8} more</p>}
        </Card>
      )}

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{stage === "all" ? "All leads" : STAGES.find((s) => s.id === stage)?.label}</h2>
        {!adding && <Button onClick={() => setAdding(true)}><UserPlus size={16} aria-hidden="true" /> Add lead</Button>}
      </div>

      {adding && <LeadForm onDone={() => setAdding(false)} />}

      {leads.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-medium">{db.leads.length === 0 ? "No leads yet" : "No leads in this stage"}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
            {db.leads.length === 0 ? "Add a lead to start tracking follow-ups." : "Move a lead here from its card, or pick another stage."}
          </p>
        </Card>
      ) : (
        <ul className="space-y-4">
          {leads.map((l) => <li key={l.id}><LeadCard lead={l} today={today} /></li>)}
        </ul>
      )}
    </div>
  );
}
