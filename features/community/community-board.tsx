"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LocalNotice } from "@/features/business/local-notice";
import { cn } from "@/lib/utils/cn";
import type { City } from "@/types/domain";
import { POST_TYPES, openReports, visibleFeed, type Post, type PostType } from "./community-store";
import { ModerationPanel } from "./moderation-panel";
import { PostCard } from "./post-card";
import { PostForm } from "./post-form";
import { useCommunity } from "./use-community";

export function CommunityBoard({ cities, samples }: { cities: City[]; samples: Post[] }) {
  const db = useCommunity();
  const [tab, setTab] = useState<"feed" | "moderation">("feed");
  const [type, setType] = useState<PostType | "">("");
  const [cityId, setCityId] = useState("");
  const [adding, setAdding] = useState(false);
  const feed = visibleFeed(db, samples, { type: type || undefined, cityId: cityId || undefined });
  const reportCount = openReports(db).length;

  const chip = (active: boolean) =>
    cn("inline-flex min-h-9 items-center rounded-full border px-3 text-sm", active ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink");
  const tabBtn = (id: "feed" | "moderation", label: string) => (
    <button type="button" role="tab" id={`ctab-${id}`} aria-selected={tab === id} aria-controls={`cpanel-${id}`} onClick={() => setTab(id)}
      className={cn("min-h-11 rounded-md px-4 text-sm font-medium", tab === id ? "bg-midnight-700 text-ink" : "text-ink-muted hover:text-ink")}>
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-6">
      <LocalNotice />
      <p className="text-sm text-ink-muted">The posts marked “Sample post” are fictional demo content. Everything you write stays on this device until accounts and a database are connected.</p>

      <div role="tablist" aria-label="Community views" className="flex gap-2 border-b border-line pb-2">
        {tabBtn("feed", "Feed")}
        {tabBtn("moderation", reportCount > 0 ? `Moderation (${reportCount})` : "Moderation")}
      </div>

      {tab === "feed" ? (
        <section role="tabpanel" id="cpanel-feed" aria-labelledby="ctab-feed" className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            <button type="button" className={chip(type === "")} aria-pressed={type === ""} onClick={() => setType("")}>All types</button>
            {POST_TYPES.map((t) => <button key={t.id} type="button" className={chip(type === t.id)} aria-pressed={type === t.id} onClick={() => setType(t.id)}>{t.label}</button>)}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by city">
            <button type="button" className={chip(cityId === "")} aria-pressed={cityId === ""} onClick={() => setCityId("")}>Anywhere</button>
            {cities.map((c) => <button key={c.id} type="button" className={chip(cityId === c.id)} aria-pressed={cityId === c.id} onClick={() => setCityId(c.id)}>{c.name}</button>)}
          </div>

          {!adding && <div><Button onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> New post</Button></div>}
          {adding && <PostForm cities={cities} onDone={() => setAdding(false)} />}

          {feed.length === 0 ? (
            <Card className="py-10 text-center">
              <p className="font-medium">Nothing here yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">No posts match these filters. Try another type or city, or start the conversation.</p>
            </Card>
          ) : (
            <ul className="space-y-4">
              {feed.map((p) => <li key={p.id}><PostCard post={p} db={db} cityName={cities.find((c) => c.id === p.cityId)?.name ?? ""} /></li>)}
            </ul>
          )}
        </section>
      ) : (
        <section role="tabpanel" id="cpanel-moderation" aria-labelledby="ctab-moderation">
          <ModerationPanel db={db} samples={samples} />
        </section>
      )}
    </div>
  );
}
