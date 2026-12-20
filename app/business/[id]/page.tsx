import type { Metadata } from "next";
import { Suspense } from "react";
import { BusinessDetail } from "@/features/business/business-detail";
import { getRepositories } from "@/lib/services";

/**
 * Pre-render the records we can enumerate. If none can be listed (for example
 * the database is unreachable at build time) a placeholder id keeps the build
 * valid; it resolves to a not-found page.
 */
export async function generateStaticParams() {
  try {
    const rows = await getRepositories().businesses.search({ limit: 100 });
    if (rows.length > 0) return rows.map((b) => ({ id: b.id }));
  } catch {
    // fall through to the placeholder
  }
  return [{ id: "none" }];
}

export const metadata: Metadata = { title: "Business" };

export default function BusinessPage({ params }: PageProps<"/business/[id]">) {
  return (
    <Suspense fallback={<p role="status" className="pt-8 text-sm text-ink-muted">Loading…</p>}>
      <Resolved params={params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: PageProps<"/business/[id]">["params"] }) {
  const { id } = await params;
  return <BusinessDetail id={id} />;
}
