import { MapPinOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isMapConfigured } from "@/config/env";

/**
 * Honest map state. Phase 1 does not render a map. When a style URL is
 * configured we say so; we never draw a fake map.
 */
export function MapPreview() {
  const configured = isMapConfigured();
  return (
    <section aria-labelledby="map-title" className="mx-auto mt-20 max-w-6xl">
      <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-line-strong bg-midnight-800">
          <MapPinOff size={22} aria-hidden="true" className="text-ink-muted" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="map-title" className="text-base font-semibold">VALI MAP</h2>
            <Badge tone="caution">{configured ? "Style configured, map arrives in Phase 2" : "Not configured"}</Badge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {configured
              ? "A map style URL is set. The MapLibre GL JS map is built in Phase 2."
              : "No map tile provider is configured, so no map is shown. Set NEXT_PUBLIC_MAP_STYLE_URL to a properly licensed MapLibre style (see docs/ENVIRONMENT.md)."}
          </p>
        </div>
      </Card>
    </section>
  );
}
