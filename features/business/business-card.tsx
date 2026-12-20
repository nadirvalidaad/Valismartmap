import Link from "next/link";
import { Badge, OriginBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Business, Category, City } from "@/types/domain";

export function BusinessCard({ business: b, cities, categories }: { business: Business; cities: City[]; categories: Category[] }) {
  const city = cities.find((c) => c.id === b.cityId);
  const cat = categories.find((c) => c.slug === b.categorySlug);
  return (
    <Card className="transition-colors hover:border-line-strong">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-medium">
            <Link href={`/business/${b.id}`} className="after:absolute after:inset-0 relative">
              {b.name}
            </Link>
          </h2>
          <p className="text-sm text-ink-muted">{[cat?.labels.en, b.locality, city?.name].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex gap-2">
          <OriginBadge origin={b.provenance.origin} />
          {b.verification === "unverified" && <Badge>Unverified</Badge>}
        </div>
      </div>
    </Card>
  );
}
