import { CheckCircle2, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import type { ModuleDefinition } from "@/config/modules";

/** Honest placeholder for modules that are designed but not built yet. */
export function ModulePage({ module: m }: { module: ModuleDefinition }) {
  return (
    <article className="mx-auto max-w-3xl pt-4">
      <div className="flex items-center gap-3">
        <m.icon size={28} aria-hidden="true" className="text-signal-400" />
        <StatusBadge status={m.status} />
      </div>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{m.name}</h1>
      <p className="mt-2 text-lg text-ink-muted">{m.tagline}</p>
      <p className="mt-6 text-ink">{m.description}</p>

      <Card className="mt-8">
        <h2 className="text-sm font-semibold">Planned capabilities</h2>
        <ul className="mt-3 space-y-2">
          {m.capabilities.map((c) => (
            <li key={c} className="flex items-start gap-2 text-sm text-ink-muted">
              <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-ink-faint" />
              {c}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-4 border-caution-900 bg-caution-900/20">
        <div className="flex items-start gap-3">
          <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-caution-400" />
          <div className="text-sm">
            <p className="font-medium">Coming in Phase {m.phase}</p>
            <p className="mt-1 text-ink-muted">
              This module is not functional yet. Nothing on this page is connected to real data or a live integration.
            </p>
            {m.requires && <p className="mt-2 text-ink-muted"><span className="text-ink">Needs:</span> {m.requires}</p>}
          </div>
        </div>
      </Card>

      <div className="mt-8">
        <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
      </div>
    </article>
  );
}
