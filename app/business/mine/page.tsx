import type { Metadata } from "next";
import { OwnerDashboard } from "@/features/business/owner-dashboard";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "My businesses" };

export default async function MyBusinessesPage() {
  const repos = getRepositories();
  const [cities, categories] = await Promise.all([repos.cities.list(), repos.categories.list()]);
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Owner dashboard</h1>
      <OwnerDashboard cities={cities} categories={categories} />
    </div>
  );
}
