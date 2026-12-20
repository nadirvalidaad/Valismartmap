"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { browserCtx } from "@/lib/local/create-store";
import { fieldErrors, leadSchema } from "@/features/business/schema";
import { addLead } from "./crm-store";
import { mutateCrm } from "./use-crm";

export function LeadForm({ onDone }: { onDone: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = leadSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!mutateCrm((db) => addLead(db, parsed.data, browserCtx).db)) return setErrors({ form: "Could not save in this browser." });
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-lg border border-line bg-midnight-900 p-5">
      {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="name" label="Contact name" error={errors.name} required />
        <TextField id="businessName" label="Business (optional)" error={errors.businessName} />
        <TextField id="contact" label="Phone or email (optional)" error={errors.contact} />
        <TextField id="source" label="Where did you find them? (optional)" error={errors.source} placeholder="Referral, walk-in…" />
      </div>
      <div className="flex gap-3">
        <Button type="submit">Add lead</Button>
        <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
