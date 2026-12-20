import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

export function CoverageNotice() {
  return (
    <section aria-labelledby="cov-title" className="mx-auto mt-6 max-w-6xl">
      <Card className="flex items-start gap-4 border-caution-900 bg-caution-900/20">
        <ShieldCheck size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-caution-400" />
        <div>
          <h2 id="cov-title" className="text-base font-semibold">Coverage is transparent</h2>
          <p className="mt-1 text-sm text-ink-muted">
            This build runs on clearly labelled <strong className="font-medium text-ink">demo data</strong>. No real
            city statistics or verified business records are connected yet. When real sources arrive, every record
            will show its source, last-checked date and verification status. Missing data means &ldquo;not found in
            checked sources&rdquo;, never &ldquo;does not exist&rdquo;.
          </p>
        </div>
      </Card>
    </section>
  );
}
