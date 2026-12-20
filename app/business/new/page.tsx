import type { Metadata } from "next";
import { BusinessForm } from "@/features/business/business-form";
import { getRepositories } from "@/lib/services";

export const metadata: Metadata = { title: "Add business" };

export default async function NewBusinessPage() {
  const repos = getRepositories();
  const [cities, categories] = await Promise.all([repos.cities.list(), repos.categories.list()]);
  return (
    <div className="mx-auto max-w-2xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">Add your business</h1>
      <p className="mb-6 mt-2 text-ink-muted">Only the name, category and city are required.</p>
      <BusinessForm cities={cities} categories={categories} />
    </div>
  );
}
