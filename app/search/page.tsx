import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchForm } from "@/components/layout/top-search";
import { SearchResults } from "@/features/search/search-results";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">Search</h1>
      <div className="mt-5"><SearchForm size="lg" /></div>
      <Suspense fallback={<p role="status" className="mt-8 text-sm text-ink-muted">Searching…</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
