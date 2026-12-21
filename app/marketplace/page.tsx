import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { SAMPLE_PROVIDERS } from "@/data/mock/marketplace";
import { MarketplaceBoard } from "@/features/marketplace/marketplace-board";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI MARKETPLACE" };

export default async function MarketplacePage() {
  const repos = getRepositories();
  const [cities, categories] = await Promise.all([repos.cities.list(), repos.categories.list()]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI MARKETPLACE</h1>
      <p className="mb-6 mt-2 text-ink-muted">Find local service providers and keep track of your quote requests.</p>
      {/* Sample providers are demo content passed as props; they are never presented as real. */}
      <MarketplaceBoard providers={SAMPLE_PROVIDERS} cities={cities} categories={categories} />
    </div>
  );
}
