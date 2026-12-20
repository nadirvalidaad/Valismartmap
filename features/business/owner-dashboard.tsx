"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextArea, TextField } from "@/components/ui/field";
import { mutateLocalDb, useLocalDb } from "@/lib/local/use-local-db";
import { removeBusiness, updateBusinessDetails } from "@/lib/local/store";
import type { Business, Category, City } from "@/types/domain";
import { computeCompleteness } from "./completeness";
import { LocalNotice } from "./local-notice";
import { businessDetailsSchema, fieldErrors } from "./schema";

const SUGGESTION: Record<string, string> = {
  phone: "Add a public phone number so customers can reach you.",
  website: "Add your website or main social page.",
  hours: "Add opening hours.",
  description: "Describe what the business offers.",
  locality: "Add the locality to help people find you.",
};

function BusinessRow({ b, city, category }: { b: Business; city?: City; category?: Category }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const genome = computeCompleteness(b);
  const suggestions = genome.items.filter((i) => !i.present && SUGGESTION[i.key]).slice(0, 3);

  function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = businessDetailsSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!mutateLocalDb((db) => updateBusinessDetails(db, b.id, parsed.data))) return setErrors({ form: "Could not save in this browser." });
    setErrors({});
    setEditing(false);
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-medium">{b.name}</h2>
          <p className="text-sm text-ink-muted">{[category?.labels.en, b.locality, city?.name].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="caution">Saved on this device</Badge>
          <Badge>Unverified</Badge>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between text-sm">
        <span className="text-ink-muted">Profile completeness</span>
        <span className="tabular-nums">{genome.percent}%</span>
      </div>
      <div role="progressbar" aria-label={`Completeness of ${b.name}`} aria-valuenow={genome.percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-midnight-700">
        <div className="h-full rounded-full bg-signal-400" style={{ width: `${genome.percent}%` }} />
      </div>
      {suggestions.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-muted">
          {suggestions.map((s) => <li key={s.key}>{SUGGESTION[s.key]}</li>)}
        </ul>
      )}

      {editing ? (
        <form onSubmit={onSave} noValidate className="mt-5 flex flex-col gap-4 border-t border-line pt-5">
          {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id={`phone-${b.id}`} name="phone" label="Public phone" type="tel" defaultValue={b.phone ?? ""} error={errors.phone} />
            <TextField id={`website-${b.id}`} name="website" label="Website" type="url" defaultValue={b.website ?? ""} error={errors.website} />
          </div>
          <TextField id={`hours-${b.id}`} name="openingHours" label="Opening hours" defaultValue={b.openingHours ?? ""} error={errors.openingHours} />
          <TextArea id={`desc-${b.id}`} name="description" label="Description" defaultValue={b.description ?? ""} error={errors.description} />
          <div className="flex gap-3">
            <Button type="submit">Save changes</Button>
            <Button type="button" variant="ghost" onClick={() => { setEditing(false); setErrors({}); }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-4">
          <Button variant="secondary" onClick={() => setEditing(true)}>Edit details</Button>
          {confirming ? (
            <>
              <Button onClick={() => mutateLocalDb((db) => removeBusiness(db, b.id))} className="bg-danger-400 hover:bg-danger-400/80">Yes, delete</Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
            </>
          ) : (
            <Button variant="ghost" onClick={() => setConfirming(true)}>Delete</Button>
          )}
        </div>
      )}
    </Card>
  );
}

export function OwnerDashboard({ cities, categories }: { cities: City[]; categories: Category[] }) {
  const db = useLocalDb();
  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">My businesses</h2>
        <ButtonLink href="/business/new">Add business</ButtonLink>
      </div>

      {db.businesses.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-medium">No businesses yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">Add a business to see its profile completeness and improvement suggestions.</p>
        </Card>
      ) : (
        <ul className="space-y-4">
          {db.businesses.map((b) => (
            <li key={b.id}>
              <BusinessRow b={b} city={cities.find((c) => c.id === b.cityId)} category={categories.find((c) => c.slug === b.categorySlug)} />
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="claims-title">
        <h2 id="claims-title" className="text-lg font-semibold">Claim requests</h2>
        {db.claims.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            None yet. Open a business in <Link href="/discover" className="text-signal-400 underline">Discover</Link> and choose “Request to claim”.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {db.claims.map((c) => (
              <li key={c.id}>
                <Card className="text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{c.businessName}</p>
                    <Badge tone="caution">Saved locally, not reviewed</Badge>
                  </div>
                  <p className="mt-1 text-ink-muted">{c.claimantName} · {c.contact} · {new Date(c.createdAt).toLocaleDateString()}</p>
                  {c.note && <p className="mt-2 text-ink-muted">{c.note}</p>}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
