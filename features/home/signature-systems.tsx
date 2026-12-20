import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { modulesByGroup } from "@/config/modules";

export function SignatureSystems() {
  const systems = modulesByGroup("signature");
  return (
    <section aria-labelledby="sig-title" className="mx-auto mt-20 max-w-6xl">
      <h2 id="sig-title" className="text-2xl font-semibold tracking-tight">Five signature systems, one AI layer</h2>
      <p className="mt-2 max-w-2xl text-ink-muted">
        Each system is designed in from day one and ships progressively. Status badges show exactly what works today.
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {systems.map((m) => (
          <li key={m.slug}>
            <Link href={`/${m.slug}`} className="group block h-full rounded-lg">
              <Card className="h-full transition-colors group-hover:border-line-strong">
                <div className="flex items-start justify-between gap-3">
                  <m.icon size={22} aria-hidden="true" className="text-signal-400" />
                  <StatusBadge status={m.status} />
                </div>
                <h3 className="mt-4 flex items-center gap-1 text-sm font-semibold tracking-wide">
                  {m.name}
                  <ArrowUpRight size={14} aria-hidden="true" className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
                <p className="mt-1 text-sm text-ink-muted">{m.tagline}</p>
                <p className="mt-3 text-xs text-ink-faint">Arrives in Phase {m.phase}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
