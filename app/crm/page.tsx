import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { CrmBoard } from "@/features/crm/crm-board";

export const metadata: Metadata = { title: "VALI CRM" };

export default function CrmPage() {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI CRM</h1>
      <p className="mb-6 mt-2 text-ink-muted">Pipeline, tasks, notes and follow-up history.</p>
      <CrmBoard />
    </div>
  );
}
