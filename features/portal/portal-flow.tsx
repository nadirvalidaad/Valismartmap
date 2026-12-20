"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Camera, CheckCircle2, Info, SearchX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { LocalNotice } from "@/features/business/local-notice";
import { fieldErrors, newBusinessSchema } from "@/features/business/schema";
import { addBusiness } from "@/lib/local/store";
import { browserCtx, mutateLocalDb, useLocalDb } from "@/lib/local/use-local-db";
import type { Business, Category, City } from "@/types/domain";
import { suggestCategories } from "./category-suggest";
import { validateImage } from "./image-validation";
import { manualEntryProvider } from "./ocr";
import { findMatches, suggestName } from "./text-match";

interface Props {
  cities: City[];
  categories: Category[];
  listed: Business[];
}

export function PortalFlow({ cities, categories, listed }: Props) {
  const local = useLocalDb().businesses;
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [signText, setSignText] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [name, setName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [cityId, setCityId] = useState("");
  const [locality, setLocality] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<string | null>(null);

  // Release the preview object URL when it changes or the page closes.
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const suggestions = useMemo(
    () => suggestCategories(`${signText} ${name}`, categories.map((c) => c.slug)),
    [signText, name, categories],
  );
  const matches = useMemo(() => findMatches(name, [...listed, ...local], cityId || undefined), [name, listed, local, cityId]);
  const catLabel = (slug: string) => categories.find((c) => c.slug === slug)?.labels.en ?? slug;

  function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImage(file);
    if (!check.ok) {
      setPhotoError(check.reason);
      setPhotoUrl(null);
      e.target.value = "";
      return;
    }
    setPhotoError(null);
    setPhotoUrl(URL.createObjectURL(file));
  }

  function toReview() {
    const suggested = suggestName(signText);
    setName(suggested);
    setCategorySlug(suggestCategories(signText, categories.map((c) => c.slug))[0]?.slug ?? "");
    setReviewing(true);
  }

  function reset() {
    setPhotoUrl(null); setPhotoError(null); setSignText(""); setReviewing(false); setName(""); setCategorySlug("");
    setCityId(""); setLocality(""); setConfirmed(false); setErrors({}); setCreated(null);
  }

  function onCreate() {
    const parsed = newBusinessSchema.safeParse({ name, categorySlug, cityId, locality });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!mutateLocalDb((db) => addBusiness(db, parsed.data, browserCtx).db)) return setErrors({ form: "Your browser blocked saving on this device." });
    setErrors({});
    setCreated(parsed.data.name);
  }

  if (created) {
    return (
      <div role="status" className="rounded-lg border border-signal-900 bg-signal-900/30 p-5">
        <p className="flex items-center gap-2 font-medium"><CheckCircle2 size={18} aria-hidden="true" className="text-signal-400" /> “{created}” saved on this device</p>
        <p className="mt-2 text-sm text-ink-muted">It is unverified, not published anywhere, and not confirmed as yours. Add more details or request ownership checks once accounts exist.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/business/mine">Open my businesses</ButtonLink>
          <Button variant="secondary" onClick={reset}>Scan another</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <Card className="flex items-start gap-3 border-caution-900 bg-caution-900/20">
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-caution-400" />
        <div className="text-sm text-ink-muted">
          <p><span className="font-medium text-ink">OCR is not connected</span>{manualEntryProvider.connected ? "" : " yet"}. Your photo is only previewed here and is never uploaded, so please type what the sign says.</p>
          <p className="mt-1">A photo or a name on a sign is not proof of identity or ownership. Nothing is published automatically.</p>
        </div>
      </Card>

      <section aria-labelledby="p1" className="flex flex-col gap-4">
        <h2 id="p1" className="text-lg font-semibold">1. Photo of the sign (optional)</h2>
        <label htmlFor="photo" className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-midnight-800 px-4 text-sm font-medium hover:bg-midnight-700 focus-within:outline-2">
          <Camera size={18} aria-hidden="true" /> Take or choose a photo
        </label>
        <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={onPhoto} className="sr-only" />
        {photoError && <p role="alert" className="text-sm text-danger-400">{photoError}</p>}
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimisable
          <img src={photoUrl} alt="Your photo of the business sign" className="max-h-72 w-fit max-w-full rounded-lg border border-line" />
        )}
      </section>

      <section aria-labelledby="p2" className="flex flex-col gap-4">
        <h2 id="p2" className="text-lg font-semibold">2. What does the sign say?</h2>
        <TextArea id="signText" label="Text on the sign" value={signText} onChange={(e) => { setSignText(e.target.value); setReviewing(false); }} hint="Put the business name on the first line." />
        <div>
          <Button onClick={toReview} disabled={signText.trim() === ""}>Find matches</Button>
        </div>
      </section>

      {reviewing && (
        <section aria-labelledby="p3" className="flex flex-col gap-5">
          <h2 id="p3" className="text-lg font-semibold">3. Review and confirm</h2>
          {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
          <TextField id="name" label="Business name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField id="cityId" label="City" value={cityId} onChange={(e) => setCityId(e.target.value)} error={errors.cityId}>
              <option value="">Choose…</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </SelectField>
            <SelectField
              id="categorySlug" label="Category" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} error={errors.categorySlug}
              hint={suggestions[0] ? `Keyword suggestion: ${catLabel(suggestions[0].slug)} (matched “${suggestions[0].matched.join("”, “")}”). Please check it.` : "No category suggestion. Choose one."}
            >
              <option value="">Choose…</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
            </SelectField>
          </div>
          <TextField id="locality" label="Locality (optional)" value={locality} onChange={(e) => setLocality(e.target.value)} />

          <div>
            <h3 className="text-sm font-semibold">Possible existing listings</h3>
            {matches.length === 0 ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted"><SearchX size={16} aria-hidden="true" /> Not found in checked sources (demo data and this device). That does not mean it is not listed elsewhere.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {matches.map((m) => (
                  <li key={m.business.id}>
                    <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <p className="font-medium">{m.business.name}</p>
                        <p className="text-xs text-ink-muted">Text similarity {Math.round(m.score * 100)}% · {m.business.provenance.origin === "demo" ? "demo record" : "saved on this device"}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={m.kind === "possible_duplicate" ? "caution" : "neutral"}>{m.kind === "possible_duplicate" ? "Possible duplicate" : "Possible match"}</Badge>
                        <Link href={m.business.provenance.origin === "demo" ? `/business/${m.business.id}` : "/business/mine"} className="text-sm text-signal-400 underline">
                          {m.business.provenance.origin === "demo" ? "View / claim" : "Open"}
                        </Link>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-signal-400)]" />
            <span>I have checked these details. I understand they come from my own reading of a sign, are unverified, and nothing is published automatically.</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onCreate} disabled={!confirmed}>Create profile on this device</Button>
            <Button variant="ghost" onClick={reset}>Start over</Button>
          </div>
        </section>
      )}
    </div>
  );
}
