import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPublicEnv } from "@/config/env";
import { getRepositories } from "@/lib/services";
import { cn } from "@/lib/utils/cn";
import { MapView } from "./map-view";

const WORLD_CENTER = { lat: 20, lng: 0 };

export async function MapPageContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const cityParam = Array.isArray(sp.city) ? sp.city[0] : sp.city;
  const styleUrl = getPublicEnv().NEXT_PUBLIC_MAP_STYLE_URL;
  const cities = await getRepositories().cities.list();
  const selected = cities.find((c) => c.id === cityParam);
  const center = selected?.center ?? WORLD_CENTER;

  return (
    <>
      <nav aria-label="City" className="mt-6 flex flex-wrap gap-2">
        {[{ id: "", name: "World" }, ...cities].map((c) => {
          const active = (c.id || undefined) === (selected?.id ?? undefined);
          return (
            <Link
              key={c.id || "world"}
              href={c.id ? `/map?city=${c.id}` : "/map"}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center rounded-full border px-3 text-sm",
                active ? "border-signal-400 bg-signal-900/50 text-signal-300" : "border-line-strong text-ink-muted hover:text-ink",
              )}
            >
              {c.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6">
        {styleUrl ? (
          <MapView key={`${selected?.id ?? "world"}`} styleUrl={styleUrl} center={center} zoom={selected ? 11 : 1.5} />
        ) : (
          <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-line-strong bg-midnight-800">
              <MapPinOff size={22} aria-hidden="true" className="text-ink-muted" />
            </div>
            <div>
              <Badge tone="caution">Not configured</Badge>
              <p className="mt-2 text-sm text-ink-muted">
                No map tile provider is configured, so no map is shown. Set <code className="font-mono text-xs">NEXT_PUBLIC_MAP_STYLE_URL</code> to a MapLibre style whose license you have accepted (see docs/ENVIRONMENT.md).
              </p>
            </div>
          </Card>
        )}
      </div>
      <p className="mt-4 text-xs text-ink-faint">
        The map shows the base layer only. Business markers need coordinates and arrive with the PostGIS read path. Map data attribution is shown by the map itself.
      </p>
    </>
  );
}
