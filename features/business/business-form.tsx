"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { browserCtx, mutateLocalDb } from "@/lib/local/use-local-db";
import { addBusiness } from "@/lib/local/store";
import type { Category, City } from "@/types/domain";
import { fieldErrors, newBusinessSchema } from "./schema";
import { LocalNotice } from "./local-notice";

export function BusinessForm({ cities, categories }: { cities: City[]; categories: Category[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedName, setSavedName] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const parsed = newBusinessSchema.safeParse(raw);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    const ok = mutateLocalDb((db) => addBusiness(db, parsed.data, browserCtx).db);
    if (!ok) return setErrors({ form: "Your browser blocked saving on this device. Check that site storage is allowed." });
    setErrors({});
    setSavedName(parsed.data.name);
    form.reset();
  }

  if (savedName) {
    return (
      <div role="status" className="rounded-lg border border-signal-900 bg-signal-900/30 p-5">
        <p className="flex items-center gap-2 font-medium"><CheckCircle2 size={18} aria-hidden="true" className="text-signal-400" /> “{savedName}” saved on this device</p>
        <p className="mt-2 text-sm text-ink-muted">It is unverified and not published anywhere. You can complete its profile in your dashboard.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/business/mine">Open my businesses</ButtonLink>
          <Button variant="secondary" onClick={() => setSavedName(null)}>Add another</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <LocalNotice />
      {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
      <TextField id="name" label="Business name" required error={errors.name} maxLength={200} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField id="categorySlug" label="Category" defaultValue="" error={errors.categorySlug} required>
          <option value="">Choose…</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
        </SelectField>
        <SelectField id="cityId" label="City" defaultValue="" error={errors.cityId} required>
          <option value="">Choose…</option>
          {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </SelectField>
      </div>
      <TextField id="locality" label="Locality (optional)" error={errors.locality} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="phone" label="Public phone (optional)" type="tel" inputMode="tel" error={errors.phone} />
        <TextField id="website" label="Website (optional)" type="url" inputMode="url" placeholder="https://" error={errors.website} />
      </div>
      <TextField id="openingHours" label="Opening hours (optional)" error={errors.openingHours} placeholder="Mon–Sat 9:00–18:00" />
      <TextArea id="description" label="Description (optional)" error={errors.description} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Save business</Button>
        <Link href="/business" className="inline-flex min-h-11 items-center px-3 text-sm text-ink-muted hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}
