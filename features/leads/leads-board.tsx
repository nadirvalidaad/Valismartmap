"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { LocalNotice } from "@/features/business/local-notice";
import { browserCtx } from "@/lib/local/create-store";
import { cn } from "@/lib/utils/cn";
import type { Business, Category, City } from "@/types/domain";
import { addLead, createList, deleteList, findLeads, listToCsv, removeLead, setNote, type LeadCriteria } from "./leads";
import { mutateLeads, useLeads } from "./use-leads";

export function LeadsBoard({ businesses, cities, categories }: { businesses: Business[]; cities: City[]; categories: Category[] }) {
  const db = useLeads();
  const [tab, setTab] = useState<"search" | "lists">("search");
  const [crit, setCrit] = useState<LeadCriteria>({});
  const [searched, setSearched] = useState(false);
  const [listId, setListId] = useState("");
  const [newList, setNewList] = useState("");
  const [msg, setMsg] = useState("");
  const results = searched ? findLeads(crit, businesses, cities, categories) : [];
  const target = db.lists.find((l) => l.id === listId) ?? db.lists[0];
  const set = (p: Partial<LeadCriteria>) => { setCrit((c) => ({ ...c, ...p })); setSearched(false); };
  const tabBtn = (id: "search" | "lists", label: string) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn("min-h-11 rounded-md px-4 text-sm font-medium", tab === id ? "bg-midnight-700 text-ink" : "text-ink-muted hover:text-ink")}>{label}</button>
  );

  function makeList() {
    if (newList.trim().length < 2) return setMsg("Give the list a name of at least 2 characters.");
    mutateLeads((d) => createList(d, newList, browserCtx));
    setNewList(""); setMsg("");
  }
  function download(name: string, csv: string) {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name.replace(/[^\p{L}\p{N} _.-]/gu, "").trim() || "leads"}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <p className="text-sm text-ink-muted">
        Leads come only from the records in this app (demo: fictional samples). Contact details appear only if they are already in a record; nothing is
        scraped, guessed or looked up elsewhere. Every lead shows why it matched.
      </p>
      <div role="tablist" aria-label="Leads views" className="flex gap-2 border-b border-line pb-2">
        {tabBtn("search", "Search")}
        {tabBtn("lists", db.lists.length ? `My lists (${db.lists.length})` : "My lists")}
      </div>

      {tab === "search" ? (
        <section role="tabpanel" className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField id="city" label="City" value={crit.cityId ?? ""} onChange={(e) => set({ cityId: e.target.value || undefined })}>
              <option value="">Any city</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </SelectField>
            <SelectField id="cat" label="Category" value={crit.categorySlug ?? ""} onChange={(e) => set({ categorySlug: e.target.value || undefined })}>
              <option value="">Any category</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
            </SelectField>
          </div>
          <TextField id="kw" label="Keyword (optional)" value={crit.keyword ?? ""} onChange={(e) => set({ keyword: e.target.value })} />
          <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={Boolean(crit.verifiedOnly)} onChange={(e) => set({ verifiedOnly: e.target.checked })} className="size-5" /> Verified only</label>
          <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={Boolean(crit.hasPublicContact)} onChange={(e) => set({ hasPublicContact: e.target.checked })} className="size-5" /> Has a public phone or website</label>
          <div><Button type="button" onClick={() => setSearched(true)}>Search</Button></div>

          {searched && (
            <>
              <p role="status" className="text-sm text-ink-muted">{results.length} lead(s) found in checked sources.{results.length === 0 && " That does not mean none exist."}</p>
              {results.length > 0 && db.lists.length === 0 && <p className="text-sm text-caution-400">Create a list in “My lists” first to save leads.</p>}
              {results.length > 0 && db.lists.length > 0 && (
                <SelectField id="target" label="Save to list" value={target?.id ?? ""} onChange={(e) => setListId(e.target.value)}>
                  {db.lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </SelectField>
              )}
              <ul className="flex flex-col gap-4">
                {results.map((l) => {
                  const saved = target?.leads.some((x) => x.businessId === l.business.id);
                  return (
                    <li key={l.business.id}>
                      <Card>
                        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">{l.business.name}</h2><Badge>Sample record</Badge></div>
                        <p className="text-sm text-ink-muted">{[l.categoryLabel, l.business.locality, l.cityName].filter(Boolean).join(" · ")}</p>
                        <p className="mt-2 text-sm">{l.contact.phone || l.contact.website ? [l.contact.phone, l.contact.website].filter(Boolean).join(" · ") : "No public contact in our records."}</p>
                        <p className="mt-2 text-xs font-medium text-ink-muted">Why this matched</p>
                        <ul className="list-disc space-y-0.5 pl-5 text-sm">{l.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                        {target && (
                          <Button type="button" className="mt-3" disabled={saved} aria-label={`Save ${l.business.name} to list`}
                            onClick={() => mutateLeads((d) => addLead(d, target.id, l, browserCtx))}>{saved ? "Saved" : "Save to list"}</Button>
                        )}
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      ) : (
        <section role="tabpanel" className="flex flex-col gap-4">
          <div className="flex items-end gap-3">
            <div className="flex-1"><TextField id="newlist" label="New list name" value={newList} onChange={(e) => setNewList(e.target.value)} maxLength={80} /></div>
            <Button type="button" onClick={makeList}>Create list</Button>
          </div>
          {msg && <p role="alert" className="text-sm text-danger-400">{msg}</p>}
          {db.lists.length === 0 && <p role="status" className="text-sm text-ink-muted">No lists yet.</p>}
          <ul className="flex flex-col gap-4">
            {db.lists.map((l) => (
              <li key={l.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">{l.name}</h2><Badge>{l.leads.length} lead(s)</Badge></div>
                  <ul className="mt-3 flex flex-col gap-3">
                    {l.leads.map((x) => (
                      <li key={x.businessId} className="rounded-md border border-line p-3 text-sm">
                        <div className="flex justify-between gap-2"><span className="font-medium">{x.name}</span><button type="button" className="text-ink-muted underline" onClick={() => mutateLeads((d) => removeLead(d, l.id, x.businessId))} aria-label={`Remove ${x.name}`}>Remove</button></div>
                        <p className="text-ink-muted">{x.cityName} · {x.categoryLabel}</p>
                        <TextField id={`note-${l.id}-${x.businessId}`} label="Your note" value={x.note} onChange={(e) => mutateLeads((d) => setNote(d, l.id, x.businessId, e.target.value))} />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex gap-3">
                    <Button type="button" disabled={l.leads.length === 0} onClick={() => download(l.name, listToCsv(l))}>Export CSV</Button>
                    <Button type="button" variant="ghost" onClick={() => mutateLeads((d) => deleteList(d, l.id))}>Delete list</Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
