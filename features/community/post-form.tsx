"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { browserCtx } from "@/lib/local/create-store";
import type { City } from "@/types/domain";
import { POST_TYPES, addPost, detectPersonalContact, type PostType } from "./community-store";
import { postSchema } from "./schema";
import { fieldErrors } from "@/features/business/schema";
import { mutateCommunity } from "./use-community";

export function PostForm({ cities, onDone }: { cities: City[]; onDone: () => void }) {
  const [type, setType] = useState<PostType>("question");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const contact = detectPersonalContact(body);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = postSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    const d = parsed.data;
    if (!mutateCommunity((db) => addPost(db, { type: d.type as PostType, title: d.title, body: d.body, cityId: d.cityId, eventDate: d.eventDate }, browserCtx))) {
      return setErrors({ form: "Could not save in this browser." });
    }
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-lg border border-line bg-midnight-900 p-5">
      {errors.form && <p role="alert" className="text-sm text-danger-400">{errors.form}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="type" label="Type" value={type} onChange={(e) => setType(e.target.value as PostType)} error={errors.type}>
          {POST_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </SelectField>
        <SelectField id="cityId" label="City" defaultValue="" error={errors.cityId}>
          <option value="">Choose…</option>
          {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </SelectField>
      </div>
      <TextField id="title" label="Title" error={errors.title} maxLength={120} />
      {type === "event" && <TextField id="eventDate" label="Event date" type="date" error={errors.eventDate} />}
      <TextArea
        id="body" label="Details" value={body} onChange={(e) => setBody(e.target.value)} error={errors.body} rows={4}
        hint="Posts are visible to others. Do not share phone numbers, emails or your home address unless you truly want to."
      />
      {contact.length > 0 && (
        <p role="status" className="rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          This looks like it contains {contact.map((k) => (k === "phone" ? "a phone number" : "an email address")).join(" and ")}. Consider removing it before posting.
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit">Post</Button>
        <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
