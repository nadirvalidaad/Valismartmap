"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { LocalNotice } from "@/features/business/local-notice";
import { browserCtx } from "@/lib/local/create-store";
import { cn } from "@/lib/utils/cn";
import type { Business, Category, City } from "@/types/domain";
import { STATUS_LABEL, deleteOpp, draftIntroduction, findCandidates, moveStatus, saveDraft, type Candidate } from "./worldlink";
import { mutateWorld, useWorld } from "./use-world";

export function WorldBoard({ businesses, cities, categories }: { businesses: Business[]; cities: City[]; categories: Category[] }) {
  const db = useWorld();
  const [tab, setTab] = useState<"find" | "history">("find");
  const [homeCityId, setHome] = useState(cities[0]?.id ?? "");
  const [seek, setSeek] = useState("");
  const [own, setOwn] = useState("");
  const [target, setTarget] = useState("");
  const [searched, setSearched] = useState(false);
  const [picked, setPicked] = useState<Candidate | null>(null);
  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
  const [purpose, setPurpose] = useState("");
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");

  const results = searched && seek ? findCandidates({ homeCityId, seekCategory: seek, ownCategory: own || undefined, targetCityId: target || undefined }, businesses, cities, categories) : [];
  const chip = (on: boolean) => cn("min-h-11 rounded-md px-4 text-sm font-medium", on ? "bg-midnight-700 text-ink" : "text-ink-muted hover:text-ink");

  function makeDraft() {
    if (!picked) return;
    if (name.trim().length < 2) return setErr("Enter your name.");
    if (purpose.trim().length < 10) return setErr("Describe why you want to connect (at least 10 characters).");
    setErr("");
    setDraft(draftIntroduction({ senderName: name.trim(), senderBusiness: biz.trim(), purpose, candidate: picked }));
  }
  function save() {
    if (!picked || !draft.trim()) return;
    if (!mutateWorld((d) => saveDraft(d, picked, purpose.trim(), draft, browserCtx))) return setErr("Could not save in this browser.");
    setPicked(null); setDraft(""); setPurpose(""); setTab("history");
  }

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <p className="text-sm text-ink-muted">
        Results come from the records in this app (demo: fictional samples). A listing is not a sign of interest. <strong className="font-medium text-ink">Nothing is ever sent from here</strong>:
        you approve a draft and send it yourself, outside this app.
      </p>
      <div role="tablist" aria-label="World Link views" className="flex gap-2 border-b border-line pb-2">
        <button type="button" role="tab" aria-selected={tab === "find"} className={chip(tab === "find")} onClick={() => setTab("find")}>Find partners</button>
        <button type="button" role="tab" aria-selected={tab === "history"} className={chip(tab === "history")} onClick={() => setTab("history")}>{db.items.length ? `History (${db.items.length})` : "History"}</button>
      </div>

      {tab === "find" ? (
        <section role="tabpanel" className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField id="home" label="Your city" value={homeCityId} onChange={(e) => { setHome(e.target.value); setSearched(false); }}>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </SelectField>
            <SelectField id="seek" label="I am looking for" value={seek} onChange={(e) => { setSeek(e.target.value); setSearched(false); }}>
              <option value="">Choose a category…</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
            </SelectField>
            <SelectField id="own" label="My business category (optional)" value={own} onChange={(e) => { setOwn(e.target.value); setSearched(false); }}>
              <option value="">Not specified</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
            </SelectField>
            <SelectField id="target" label="In" value={target} onChange={(e) => { setTarget(e.target.value); setSearched(false); }}>
              <option value="">Any other city</option>
              {cities.filter((c) => c.id !== homeCityId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </SelectField>
          </div>
          <div><Button type="button" onClick={() => (seek ? (setSearched(true), setPicked(null)) : setErr("Choose a category first."))}>Search</Button>{err && !picked && <span role="alert" className="ml-3 text-sm text-danger-400">{err}</span>}</div>

          {searched && results.length === 0 && <p role="status" className="text-sm text-ink-muted">Not found in checked sources for this search. That does not mean none exist.</p>}
          <ul className="flex flex-col gap-4">
            {results.map((c) => (
              <li key={c.business.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-medium">{c.business.name}</h2>
                    <div className="flex gap-2">{c.crossBorder && <Badge>Another country</Badge>}<Badge>Sample record</Badge></div>
                  </div>
                  <p className="text-sm text-ink-muted">{[c.business.locality, c.city.name, c.city.countryCode].filter(Boolean).join(" · ")}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{c.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                  <Button type="button" className="mt-4" onClick={() => { setPicked(c); setDraft(""); setErr(""); }} aria-label={`Prepare introduction to ${c.business.name}`}>Prepare introduction</Button>
                </Card>
              </li>
            ))}
          </ul>

          {picked && (
            <Card>
              <h2 className="font-medium">Introduction to {picked.business.name}</h2>
              <div className="mt-3 flex flex-col gap-4">
                <TextField id="name" label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
                <TextField id="biz" label="Your business (optional)" value={biz} onChange={(e) => setBiz(e.target.value)} />
                <TextArea id="purpose" label="Why do you want to connect?" rows={3} value={purpose} onChange={(e) => setPurpose(e.target.value)} hint="Write only what is true. Nothing is invented for you." />
                {err && <p role="alert" className="text-sm text-danger-400">{err}</p>}
                <Button type="button" onClick={makeDraft}>Create draft</Button>
                {draft && (
                  <>
                    <TextArea id="draft" label="Draft (you can edit it)" rows={9} value={draft} onChange={(e) => setDraft(e.target.value)} />
                    <div className="flex gap-3"><Button type="button" onClick={save}>Save draft</Button><Button type="button" variant="ghost" onClick={() => setPicked(null)}>Cancel</Button></div>
                  </>
                )}
              </div>
            </Card>
          )}
        </section>
      ) : (
        <section role="tabpanel" className="flex flex-col gap-4">
          {db.items.length === 0 && <p role="status" className="text-sm text-ink-muted">No introductions yet.</p>}
          <ul className="flex flex-col gap-4">
            {db.items.map((i) => (
              <li key={i.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">{i.businessName} · {i.cityName}</h2><Badge>{STATUS_LABEL[i.status]}</Badge></div>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-ink-muted">{i.draft}</pre>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {i.status === "draft" && <Button type="button" onClick={() => mutateWorld((d) => moveStatus(d, i.id, "approved", browserCtx))}>Approve draft</Button>}
                    {i.status === "approved" && <Button type="button" onClick={() => mutateWorld((d) => moveStatus(d, i.id, "sent_by_you", browserCtx))}>I sent it myself</Button>}
                    {i.status === "approved" && <Button type="button" variant="ghost" onClick={() => navigator.clipboard?.writeText(i.draft)}>Copy text</Button>}
                    {i.status !== "closed" && <Button type="button" variant="ghost" onClick={() => mutateWorld((d) => moveStatus(d, i.id, "closed", browserCtx))}>Close</Button>}
                    <Button type="button" variant="ghost" onClick={() => mutateWorld((d) => deleteOpp(d, i.id))}>Delete</Button>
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
