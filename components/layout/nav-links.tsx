"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, MODULE_GROUP_LABELS, NAV_HOME, modulesByGroup, type ModuleGroup } from "@/config/modules";
import { cn } from "@/lib/utils/cn";

const GROUPS: ModuleGroup[] = ["core", "signature", "growth", "platform"];

function isActive(pathname: string, slug: string) {
  return slug === "" ? pathname === "/" : pathname === `/${slug}` || pathname.startsWith(`/${slug}/`);
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const item = (slug: string, name: string, Icon: (typeof MODULES)[number]["icon"]) => {
    const active = isActive(pathname, slug);
    return (
      <Link
        key={slug || "home"}
        href={slug === "" ? "/" : `/${slug}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors",
          active ? "bg-midnight-700 text-ink" : "text-ink-muted hover:bg-midnight-800 hover:text-ink",
        )}
      >
        <Icon size={18} aria-hidden="true" className={active ? "text-signal-400" : undefined} />
        {name}
      </Link>
    );
  };

  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {item(NAV_HOME.slug, NAV_HOME.name, NAV_HOME.icon)}
      {GROUPS.map((g) => (
        <div key={g} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wider text-ink-faint">
            {MODULE_GROUP_LABELS[g]}
          </p>
          {modulesByGroup(g).map((m) => item(m.slug, m.name, m.icon))}
        </div>
      ))}
    </nav>
  );
}
