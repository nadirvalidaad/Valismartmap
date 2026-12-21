"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { REPORT_REASONS, openReports, resolveReport, type CommunityDb, type Post } from "./community-store";
import { mutateCommunity } from "./use-community";

export function ModerationPanel({ db, samples }: { db: CommunityDb; samples: Post[] }) {
  const reports = openReports(db);
  const find = (r: (typeof reports)[number]) => {
    if (r.targetKind === "post") {
      const p = [...db.posts, ...samples].find((x) => x.id === r.targetId);
      return p ? { title: p.title, text: p.body } : null;
    }
    const c = db.comments.find((x) => x.id === r.targetId);
    return c ? { title: "Comment", text: c.text } : null;
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-muted">
        Demo mode: you act as the only moderator on this device. Reported content is hidden from the feed while a report is open. In the real product, reports go to trained moderators and admins, with an audit log.
      </p>
      {reports.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-medium">No open reports</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">Reported posts and comments will appear here for review.</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => {
            const t = find(r);
            return (
              <li key={r.id}>
                <Card>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="caution">{r.targetKind === "post" ? "Post" : "Comment"} reported</Badge>
                    <span className="text-sm text-ink-muted">{REPORT_REASONS.find((x) => x.id === r.reason)?.label}</span>
                  </div>
                  <p className="mt-3 font-medium">{t?.title ?? "Content no longer available"}</p>
                  {t && <p className="mt-1 whitespace-pre-wrap text-sm text-ink-muted">{t.text}</p>}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button variant="secondary" onClick={() => mutateCommunity((d) => resolveReport(d, r.id, "dismissed"))}>Dismiss report, restore</Button>
                    <Button onClick={() => mutateCommunity((d) => resolveReport(d, r.id, "removed"))} className="bg-danger-400 hover:bg-danger-400/80">Remove content</Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
