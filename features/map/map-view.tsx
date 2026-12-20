"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";

interface Props {
  styleUrl: string;
  center: { lat: number; lng: number };
  zoom?: number;
}

/**
 * Renders a MapLibre map from a configured style. Phase 2a shows the base map
 * only: no business markers yet, because records have no coordinates until the
 * PostGIS read path is added.
 */
export function MapView({ styleUrl, center, zoom = 11 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    (async () => {
      try {
        const maplibre = await import("maplibre-gl");
        if (cancelled || !ref.current) return;
        map = new maplibre.Map({ container: ref.current, style: styleUrl, center: [center.lng, center.lat], zoom });
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
        map.on("error", (e) => setError(e.error?.message ?? "The map could not load its style or tiles."));
      } catch (e) {
        setError(e instanceof Error ? e.message : "The map failed to initialise.");
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [styleUrl, center.lat, center.lng, zoom]);

  return (
    <div className="relative">
      <div ref={ref} role="application" aria-label="Map" className="h-[60dvh] min-h-80 w-full overflow-hidden rounded-lg border border-line" />
      {error && (
        <p role="alert" className="mt-3 rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
          Map problem: {error}
        </p>
      )}
    </div>
  );
}
