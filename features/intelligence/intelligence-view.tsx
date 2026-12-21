"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Circle, Copy, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea } from "@/components/ui/field";
import { LocalNotice } from "@/features/business/local-notice";
import { addLead, addNote } from "@/features/crm/crm-store";
import { mutateCrm, useCrm } from "@/features/crm/use-crm";
import { browserCtx } from "@/lib/local/create-store";
import { useLocalDb } from "@/lib/local/use-local-db";
import { cn } from "@/lib/utils/cn";
import type { Business, Category, City } from "@/types/domain";
import { analyzePresence, prioritizedActions, type CheckStatus } from "./presence";
import { draftIntro, findOpportunities, type Opportunity } from "./scout";

interface Props {
  cities: City[];
  categories: Category[];
  listed: Business[];
}

const STATUS_UI: Record<CheckStatus, { label: string; Icon: typeof Circle; className: string }> = {
  ok: { label: "OK", Icon: CheckCircle2, className: "text-success-400" },
  missing: { label: "Missing", Icon: Circle, className: "text-ink-faint" },
  attention: { label: "Needs attention", Icon: AlertCircle, className: "text-caution-400" },
};

type Tab = "scanner" | "scout";

export function IntelligenceView({ cities, categories, listed }: Props) {
  const local = useLocalDb().businesses;
  const crm = useCrm();
  const all = useMemo(() => [...local, ...listed], [local, listed]);
  const [selectedId, setSelectedId] = useState("");
  const [tab, setTab] = useState<Tab>("scanner");
  const [sameCityOnly, setSameCityOnly] = useState(false);
  const [draft, setDraft] = useState<{ forId: string; text: string } | null>(null);
  const [copyMsg, setCopyMsg] = useState("");

  const selected = all.find((b) => b.id === selectedId);
  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? "";
  const catLabel = (slug: string) => categories.find((c) => c.slug === slug)?.labels.en ?? slug;

  const report = useMemo(() => (selected ? analyzePresence(selected) : null), [selected]);
  const opportunities = useMemo(() => (selected ? findOpportunities(selected, all, { sameCityOnly }) : []), [selected, all, sameCityOnly]);

  function startDraft(o: Opportunity) {
    if (!selected) return;
    setCopyMsg("");
    setDraft({
      forId: o.business.id,
      text: draftIntro({
        senderBusiness: selected.name, senderCategory: catLabel(selected.categorySlug), senderCity: cityName(selected.cityId),
        targetBusiness: o.business.name, targetCategory: catLabel(o.business.categorySlug), reason: o.reason,
      }),
    });
  }

  async function copyDraft() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopyMsg("Copied. Paste it into your own message; VALI has not sent anything.");
    } catch {
      setCopyMsg("Could not copy automatically. Select the text and copy it yourself.");
    }
  }

  const inCrm = (name: string) => crm.leads.some((l) => l.name === name && l.source === "VALI Opportunity Scout");
  function saveToCrm(o: Opportunity) {
    const note = `Why it may be relevant: ${o.reason} (rule-based suggestion from VALI Opportunity Scout; not confirmed)`;
    mutateCrm((db) => {
      const r = addLead(db, { name: o.business.name, source: "VALI Opportunity Scout" }, browserCtx);
      return addNote(r.db, r.lead.id, note, browserCtx);
    });
  }

  const tabBtn = (id: Tab, label: string) => (
    <button
      type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`}
      onClick={() => setTab(id)}
      className={cn("min-h-11 rounded-md px-4 text-sm font-medium", tab === id ? "bg-midnight-700 text-ink" : "text-ink-muted hover:text-ink")}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <SelectField id="business" label="Choose a business" value={selectedId} onChange={(e) => { setSelectedId(e.target.value); setDraft(null); }}>
        <option value="">Choose…</option>
        {local.length > 0 && (
          <optgroup label="Saved on this device">
            {local.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </optgroup>
        )}
        <optgroup label={listed[0]?.provenance.origin === "demo" ? "Demo records" : "Listed businesses"}>
          {listed.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </optgroup>
      </SelectField>

      {!selected && <p className="text-sm text-ink-muted">Pick a business to scan its profile or scout related businesses.</p>}

      {selected && (
        <>
          <div role="tablist" aria-label="Intelligence tools" className="flex gap-2 border-b border-line pb-2">
            {tabBtn("scanner", "Digital Presence Scanner")}
            {tabBtn("scout", "Opportunity Scout")}
          </div>

          {tab === "scanner" && report && (
            <section role="tabpanel" id="panel-scanner" aria-labelledby="tab-scanner" className="flex flex-col gap-4">
              <p className="text-sm text-ink-muted">
                Based only on the profile fields stored in VALI. It does <strong className="font-medium text-ink">not</strong> visit your website or social pages.
              </p>
              <Card>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge tone="signal">{report.counts.ok} OK</Badge>
                  <Badge tone="caution">{report.counts.attention} need attention</Badge>
                  <Badge>{report.counts.missing} missing</Badge>
                </div>
                <ul className="mt-4 space-y-3">
                  {report.checks.map((c) => {
                    const ui = STATUS_UI[c.status];
                    return (
                      <li key={c.key} className="flex items-start gap-3 text-sm">
                        <ui.Icon size={18} aria-hidden="true" className={cn("mt-0.5 shrink-0", ui.className)} />
                        <div>
                          <p><span className="font-medium">{c.label}</span> <span className="sr-only">{ui.label}.</span> <span className="text-ink-muted">{c.detail}</span></p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
              {prioritizedActions(report).length > 0 && (
                <Card>
                  <h2 className="text-sm font-semibold">What to do next, in order</h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-muted">
                    {prioritizedActions(report).map((a) => <li key={a.key}><span className="text-ink">{a.label}:</span> {a.recommendation}</li>)}
                  </ol>
                  {local.some((b) => b.id === selected.id) && (
                    <Link href="/business/mine" className="mt-4 inline-block text-sm text-signal-400 underline">Edit this profile in your dashboard</Link>
                  )}
                </Card>
              )}
            </section>
          )}

          {tab === "scout" && (
            <section role="tabpanel" id="panel-scout" aria-labelledby="tab-scout" className="flex flex-col gap-4">
              <p className="text-sm text-ink-muted">
                Suggestions come from simple category-pairing rules, shown with their reason. They are ideas to explore, <strong className="font-medium text-ink">not evidence</strong> that any business wants to work with you. Nothing is sent.
              </p>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={sameCityOnly} onChange={(e) => setSameCityOnly(e.target.checked)} className="size-4 accent-[var(--color-signal-400)]" />
                Only show businesses in {cityName(selected.cityId) || "the same city"}
              </label>

              {opportunities.length === 0 ? (
                <Card className="py-8 text-center">
                  <p className="font-medium">Not found in checked sources</p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">No listed business matched the pairing rules for {catLabel(selected.categorySlug)}{sameCityOnly ? " in this city" : ""}. Try turning off the city filter.</p>
                </Card>
              ) : (
                <ul className="space-y-3">
                  {opportunities.map((o) => (
                    <li key={o.business.id}>
                      <Card>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h2 className="font-medium">{o.business.name}</h2>
                            <p className="text-sm text-ink-muted">{[catLabel(o.business.categorySlug), cityName(o.business.cityId)].filter(Boolean).join(" · ")}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge>Rule-based suggestion</Badge>
                            {o.business.provenance.origin === "demo" && <Badge tone="caution">Demo data</Badge>}
                          </div>
                        </div>
                        <p className="mt-3 text-sm"><span className="text-ink-muted">Why:</span> {o.reason}</p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <Button variant="secondary" onClick={() => startDraft(o)}>Draft introduction</Button>
                          {inCrm(o.business.name) ? (
                            <Link href="/crm" className="inline-flex min-h-11 items-center text-sm text-signal-400 underline">Already in CRM</Link>
                          ) : (
                            <Button variant="ghost" onClick={() => saveToCrm(o)}><UserPlus size={16} aria-hidden="true" /> Save to CRM</Button>
                          )}
                        </div>
                        {draft?.forId === o.business.id && (
                          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
                            <TextArea id={`draft-${o.business.id}`} label="Introduction draft (edit freely)" rows={9} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
                            <div className="flex flex-wrap items-center gap-3">
                              <Button onClick={copyDraft}><Copy size={16} aria-hidden="true" /> Copy</Button>
                              <p role="status" className="text-sm text-ink-muted">{copyMsg || "Not sent. VALI never sends messages."}</p>
                            </div>
                          </div>
                        )}
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
