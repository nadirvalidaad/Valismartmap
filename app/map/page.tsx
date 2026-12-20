import type { Metadata } from "next";
import { Suspense } from "react";
import { MapPageContent } from "@/features/map/map-page";

export const metadata: Metadata = { title: "VALI MAP" };

export default function MapPage({ searchParams }: PageProps<"/map">) {
  return (
    <div className="mx-auto max-w-5xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">VALI MAP</h1>
      <p className="mt-2 text-ink-muted">Navigate cities on an open, configurable map.</p>
      <Suspense fallback={<p role="status" className="mt-8 text-sm text-ink-muted">Loading map…</p>}>
        <MapPageContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
