"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextArea, TextField } from "@/components/ui/field";
import { browserCtx, mutateLocalDb, useLocalDb } from "@/lib/local/use-local-db";
import { addClaim } from "@/lib/local/store";
import { claimSchema, fieldErrors } from "./schema";

export function ClaimPanel({ businessId, businessName }: { businessId: string; businessName: string }) {
  const db = useLocalDb();
  const existing = db.claims.find((c) => c.businessId === businessId);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = claimSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!mutateLocalDb((d) => addClaim(d, businessId, businessName, parsed.data, browserCtx))) {
      return setErrors({ form: "Could not save in this browser." });
    }
    setErrors({});
    setOpen(false);
  }

  return (
    <Card>
      <h2 className="text-sm font-semibold">Own this business?</h2>
      {existing ? (
        <div role="status" className="mt-2 text-sm">
          <p className="flex items-center gap-2"><CheckCircle2 size={16} aria-hidden="true" className="text-signal-400" /> Claim request saved on this device.</p>
          <p className="mt-1 text-ink-muted">Demo mode: nobody has received or reviewed it. See it in <Link href="/business/mine" className="text-signal-400 underline">your dashboard</Link>.</p>
        </div>
      ) : open ? (
        <form onSubmit={onSubmit} noValidate className="mt-3 flex flex-col gap-4">
          <p className="text-sm text-ink-muted">Demo mode: this request is saved in your browser only. Real verification (for example a phone or document check) arrives with accounts.</p>
          {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
          <TextField id="claimantName" label="Your name" error={errors.claimantName} />
          <TextField id="contact" label="Phone or email" error={errors.contact} />
          <TextArea id="note" label="How are you connected to this business? (optional)" error={errors.note} />
          <div className="flex gap-3">
            <Button type="submit">Save claim request</Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-2 text-sm text-ink-muted">Request to be recognised as the owner. Ownership is never granted automatically.</p>
          <Button variant="secondary" className="mt-4" onClick={() => setOpen(true)}>Request to claim</Button>
        </>
      )}
    </Card>
  );
}
