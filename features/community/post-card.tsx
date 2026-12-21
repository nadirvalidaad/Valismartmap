"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Flag, MessageSquare, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { fieldErrors } from "@/features/business/schema";
import { browserCtx } from "@/lib/local/create-store";
import {
  POST_TYPES, REPORT_REASONS, addComment, deletePost, reportTarget, toggleReaction, visibleComments,
  type CommunityDb, type Post, type ReportReason,
} from "./community-store";
import { commentSchema, reportSchema } from "./schema";
import { mutateCommunity } from "./use-community";

export function PostCard({ post, db, cityName }: { post: Post; db: CommunityDb; cityName: string }) {
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState<{ kind: "post" | "comment"; id: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const comments = visibleComments(db, post.id);
  const helpful = db.reactions.includes(post.id);
  const typeLabel = POST_TYPES.find((t) => t.id === post.type)?.label ?? post.type;

  function onComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = commentSchema.safeParse(Object.fromEntries(new FormData(form).entries()));
    if (!parsed.success) return setErr(fieldErrors(parsed.error));
    mutateCommunity((d) => addComment(d, post.id, parsed.data.text, browserCtx));
    setErr({});
    form.reset();
  }

  function onReport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!reporting) return;
    const parsed = reportSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
    if (!parsed.success) return setErr(fieldErrors(parsed.error));
    mutateCommunity((d) => reportTarget(d, reporting.kind, reporting.id, parsed.data.reason as ReportReason, browserCtx));
    setReporting(null);
    setErr({});
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="signal">{typeLabel}</Badge>
        {post.author === "sample" ? <Badge tone="caution">Sample post (demo)</Badge> : <Badge>Your post, on this device</Badge>}
        <span className="text-xs text-ink-faint">{cityName} · {new Date(post.createdAt).toLocaleDateString()}</span>
      </div>
      <h3 className="mt-3 font-medium">{post.title}</h3>
      {post.eventDate && <p className="mt-1 flex items-center gap-1.5 text-sm text-signal-300"><CalendarDays size={14} aria-hidden="true" /> {post.eventDate}</p>}
      <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{post.body}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant={helpful ? "primary" : "secondary"} aria-pressed={helpful} onClick={() => mutateCommunity((d) => toggleReaction(d, post.id))}>
          <ThumbsUp size={16} aria-hidden="true" /> Helpful
        </Button>
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <MessageSquare size={16} aria-hidden="true" /> {comments.length} comment{comments.length === 1 ? "" : "s"}
        </Button>
        <Button variant="ghost" onClick={() => { setReporting({ kind: "post", id: post.id }); setErr({}); }}><Flag size={16} aria-hidden="true" /> Report</Button>
        {post.author === "you" && (confirmDelete ? (
          <>
            <Button onClick={() => mutateCommunity((d) => deletePost(d, post.id))} className="bg-danger-400 hover:bg-danger-400/80">Yes, delete</Button>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>Keep</Button>
          </>
        ) : <Button variant="ghost" onClick={() => setConfirmDelete(true)}>Delete</Button>)}
      </div>

      {reporting && (
        <form onSubmit={onReport} noValidate className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
          <SelectField id={`reason-${post.id}`} name="reason" label={reporting.kind === "post" ? "Why are you reporting this post?" : "Why are you reporting this comment?"} defaultValue="" error={err.reason}>
            <option value="">Choose…</option>
            {REPORT_REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </SelectField>
          <div className="flex gap-3">
            <Button type="submit">Send report</Button>
            <Button type="button" variant="ghost" onClick={() => setReporting(null)}>Cancel</Button>
          </div>
        </form>
      )}

      {open && (
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
          <ul className="space-y-2">
            {comments.length === 0 && <li className="text-sm text-ink-muted">No comments yet.</li>}
            {comments.map((c) => (
              <li key={c.id} className="rounded-md bg-midnight-800 px-3 py-2 text-sm">
                <p className="whitespace-pre-wrap">{c.text}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-ink-faint">
                  <span>You · {new Date(c.createdAt).toLocaleString()}</span>
                  <button type="button" className="underline hover:text-ink" onClick={() => { setReporting({ kind: "comment", id: c.id }); setErr({}); }}>Report</button>
                </div>
              </li>
            ))}
          </ul>
          <form onSubmit={onComment} noValidate className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <TextField id={`comment-${post.id}`} name="text" label="Add a comment" error={err.text} />
            <Button type="submit" variant="secondary">Comment</Button>
          </form>
          <CommentContactHint />
        </div>
      )}
    </Card>
  );
}

function CommentContactHint() {
  return <p className="text-xs text-ink-faint">Comments are visible to others. Avoid sharing personal contact details.</p>;
}

