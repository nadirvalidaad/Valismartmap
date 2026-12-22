import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { LeadsBoard } from "@/features/leads/leads-board";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI LEADS" };

export default async function LeadsPage() {
  const repos = getRepositories();
  const [cities, categories, businesses] = await Promise.all([repos.cities.list(), repos.categories.list(), repos.businesses.search({ limit: 5000 })]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI LEADS</h1>
      <p className="mb-6 mt-2 text-ink-muted">Find businesses by location and category, see exactly why each matched, and keep your own lead lists.</p>
      <LeadsBoard businesses={businesses} cities={cities} categories={categories} />
    </div>
  );
}
