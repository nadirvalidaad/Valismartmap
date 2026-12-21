import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { CommunityBoard } from "@/features/community/community-board";
import { SAMPLE_POSTS } from "@/data/mock/community";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI COMMUNITY" };

export default async function CommunityPage() {
  const cities = await getRepositories().cities.list();
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI COMMUNITY</h1>
      <p className="mb-6 mt-2 text-ink-muted">Questions, recommendations, events, lost and found, and local issues, with reporting and moderation.</p>
      {/* Sample posts are demo content passed as props; they are never presented as real. */}
      <CommunityBoard cities={cities} samples={SAMPLE_POSTS} />
    </div>
  );
}
