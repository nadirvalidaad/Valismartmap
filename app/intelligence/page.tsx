import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { IntelligenceView } from "@/features/intelligence/intelligence-view";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI INTELLIGENCE" };

export default async function IntelligencePage() {
  const repos = getRepositories();
  const [cities, categories, listed] = await Promise.all([repos.cities.list(), repos.categories.list(), repos.businesses.search({ limit: 200 })]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI INTELLIGENCE</h1>
      <p className="mb-6 mt-2 text-ink-muted">Digital Presence Scanner and Opportunity Scout. Business comparison and city reports are planned.</p>
      <IntelligenceView cities={cities} categories={categories} listed={listed} />
    </div>
  );
}
