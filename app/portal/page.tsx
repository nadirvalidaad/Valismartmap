import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { PortalFlow } from "@/features/portal/portal-flow";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI PORTAL" };

export default async function PortalPage() {
  const repos = getRepositories();
  const [cities, categories, listed] = await Promise.all([repos.cities.list(), repos.categories.list(), repos.businesses.search({ limit: 200 })]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI PORTAL</h1>
      <p className="mb-6 mt-2 text-ink-muted">From a real shop sign to a digital identity, with you confirming every step.</p>
      <PortalFlow cities={cities} categories={categories} listed={listed} />
    </div>
  );
}
