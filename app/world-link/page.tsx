import type { Metadata } from "next";
import { StatusBadge } from "@/components/ui/badge";
import { WorldBoard } from "@/features/worldlink/world-board";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "VALI WORLD LINK" };

export default async function WorldLinkPage() {
  const repos = getRepositories();
  const [cities, categories, businesses] = await Promise.all([repos.cities.list(), repos.categories.list(), repos.businesses.search({ limit: 5000 })]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <StatusBadge status="preview" />
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI WORLD LINK</h1>
      <p className="mb-6 mt-2 text-ink-muted">Find suppliers, distributors and partners in other cities and countries, and prepare introductions you approve yourself.</p>
      <WorldBoard businesses={businesses} cities={cities} categories={categories} />
    </div>
  );
}
