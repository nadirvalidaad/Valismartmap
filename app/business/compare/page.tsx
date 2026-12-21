import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/features/business/compare-view";

export const metadata: Metadata = { title: "Compare businesses" };

export default function ComparePage({ searchParams }: PageProps<"/business/compare">) {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">Compare businesses</h1>
      <p className="mt-2 text-ink-muted">Put two or three profiles side by side.</p>
      <Suspense fallback={<p role="status" className="mt-8 text-sm text-ink-muted">Loading…</p>}>
        <CompareView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
