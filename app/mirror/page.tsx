import type { Metadata } from "next";
import { Suspense } from "react";
import { MirrorView } from "@/features/mirror/mirror-view";

export const metadata: Metadata = { title: "VALI MIRROR" };

export default function MirrorPage({ searchParams }: PageProps<"/mirror">) {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">VALI MIRROR</h1>
      <p className="mt-2 text-ink-muted">City intelligence from sourced data: what we know, what is missing, how fresh it is.</p>
      <Suspense fallback={<p role="status" className="mt-8 text-sm text-ink-muted">Loading…</p>}>
        <MirrorView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
