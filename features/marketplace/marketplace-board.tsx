"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TextArea, TextField } from "@/components/ui/field";
import { fieldErrors } from "@/features/business/schema";
import { LocalNotice } from "@/features/business/local-notice";
import { browserCtx } from "@/lib/local/create-store";
import { cn } from "@/lib/utils/cn";
import type { Category, City } from "@/types/domain";
import { addRequest, deleteRequest, filterProviders, withdrawRequest, type Provider } from "./marketplace-store";
import { quoteSchema } from "./schema";
import { mutateMarket, useMarket } from "./use-marketplace";

function QuoteForm({ provider, onDone }: { provider: Provider; onDone: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = quoteSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!mutateMarket((db) => addRequest(db, { provider, ...parsed.data }, browserCtx))) return setErrors({ form: "Could not save in this browser." });
    onDone();
  }
  return (
    <form onSubmit={onSubmit} noValidate aria-label={`Request a quote from ${provider.name}`} className="mt-4 flex flex-col gap-4 border-t border-line pt-4">
      {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
      <TextField id="title" label="What do you need?" error={errors.title} maxLength={120} />
      <TextArea id="details" label="Details" rows={4} error={errors.details} hint="Do not include phone numbers, emails or your home address. In demo mode nothing is sent to the provider." />
      <TextField id="budget" label="Budget (optional)" error={errors.budget} maxLength={60} />
      <div className="flex gap-3">
        <Button type="submit">Save request</Button>
        <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}

export function MarketplaceBoard({ providers, cities, categories }: { providers: Provider[]; cities: City[]; categories: Category[] }) {
  const db = useMarket();
  const [tab, setTab] = useState<"providers" | "requests">("providers");
  const [cityId, setCityId] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = filterProviders(providers, { cityId, categorySlug, query });
  const active = db.requests.filter((r) => r.status === "saved_locally").length;
  const chip = (on: boolean) =>
    cn("inline-flex min-h-9 items-center rounded-full border px-3 text-sm", on ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink");
  const tabBtn = (id: "providers" | "requests", label: string) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn("min-h-11 rounded-md px-4 text-sm font-medium", tab === id ? "bg-midnight-700 text-ink" : "text-ink-muted hover:text-ink")}>{label}</button>
  );
  const usedCats = categories.filter((c) => providers.some((p) => p.categorySlug === c.slug));

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <p className="text-sm text-ink-muted">
        Providers marked “Sample provider” are fictional. Quote requests are saved on this device only: no provider receives them, no
        payment is taken, and there are no real quotes yet.
      </p>
      <div role="tablist" aria-label="Marketplace views" className="flex gap-2 border-b border-line pb-2">
        {tabBtn("providers", "Providers")}
        {tabBtn("requests", active > 0 ? `My requests (${active})` : "My requests")}
      </div>

      {tab === "providers" ? (
        <section role="tabpanel" className="flex flex-col gap-4">
          <TextField id="q" label="Search providers or services" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div role="group" aria-label="Filter by city" className="flex flex-wrap gap-2">
            <button type="button" className={chip(cityId === "")} aria-pressed={cityId === ""} onClick={() => setCityId("")}>All cities</button>
            {cities.map((c) => <button key={c.id} type="button" className={chip(cityId === c.id)} aria-pressed={cityId === c.id} onClick={() => setCityId(c.id)}>{c.name}</button>)}
          </div>
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            <button type="button" className={chip(categorySlug === "")} aria-pressed={categorySlug === ""} onClick={() => setCategorySlug("")}>All categories</button>
            {usedCats.map((c) => <button key={c.slug} type="button" className={chip(categorySlug === c.slug)} aria-pressed={categorySlug === c.slug} onClick={() => setCategorySlug(c.slug)}>{c.labels.en}</button>)}
          </div>
          {list.length === 0 && <p role="status" className="text-sm text-ink-muted">Not found in checked sources. Try clearing a filter.</p>}
          <ul className="flex flex-col gap-4">
            {list.map((p) => (
              <li key={p.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-medium">{p.name}</h2>
                    <Badge>Sample provider</Badge>
                  </div>
                  <p className="text-sm text-ink-muted">{[categories.find((c) => c.slug === p.categorySlug)?.labels.en, cities.find((c) => c.id === p.cityId)?.name].filter(Boolean).join(" · ")}</p>
                  <p className="mt-2 text-sm">{p.summary}</p>
                  <ul className="mt-2 flex flex-wrap gap-2 text-xs text-ink-muted">{p.services.map((s) => <li key={s} className="rounded-full border border-line px-2 py-0.5">{s}</li>)}</ul>
                  {open === p.id ? (
                    <QuoteForm provider={p} onDone={() => { setOpen(null); }} />
                  ) : (
                    <Button type="button" className="mt-4" onClick={() => setOpen(p.id)} aria-label={`Request a quote from ${p.name}`}>Request a quote</Button>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section role="tabpanel" className="flex flex-col gap-4">
          {db.requests.length === 0 && <p role="status" className="text-sm text-ink-muted">No requests yet. Pick a provider and choose “Request a quote”.</p>}
          <ul className="flex flex-col gap-4">
            {db.requests.map((r) => (
              <li key={r.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-medium">{r.title}</h2>
                    <Badge>{r.status === "withdrawn" ? "Withdrawn" : "Saved on this device"}</Badge>
                  </div>
                  <p className="text-sm text-ink-muted">To {r.providerName} · {new Date(r.createdAt).toLocaleDateString()}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm">{r.details}</p>
                  {r.budget && <p className="mt-1 text-sm text-ink-muted">Budget: {r.budget}</p>}
                  <div className="mt-3 flex gap-3">
                    {r.status === "saved_locally" && <Button type="button" variant="ghost" onClick={() => mutateMarket((d) => withdrawRequest(d, r.id))}>Withdraw</Button>}
                    <Button type="button" variant="ghost" onClick={() => mutateMarket((d) => deleteRequest(d, r.id))}>Delete</Button>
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
