import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscoverView } from "@/features/discover/discover-view";

export const metadata: Metadata = { title: "VALI DISCOVER" };

export default function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">VALI DISCOVER</h1>
      <p className="mt-2 text-ink-muted">Find businesses by city and category.</p>
      <Suspense fallback={<p role="status" className="mt-8 text-sm text-ink-muted">Loading…</p>}>
        <DiscoverView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
