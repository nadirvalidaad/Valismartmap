"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Bot, Compass, Home, LayoutGrid, Map, X } from "lucide-react";
import { NavLinks } from "./nav-links";
import { InstallButton } from "@/components/pwa/install-button";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/map", label: "Map", Icon: Map },
  { href: "/discover", label: "Discover", Icon: Compass },
  { href: "/ai", label: "AI", Icon: Bot },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Close the "More" sheet whenever the route changes.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-midnight-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
                active ? "text-signal-400" : "text-ink-muted",
              )}
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-ink-muted"
        >
          <LayoutGrid size={20} aria-hidden="true" />
          More
        </button>
      </nav>

      <dialog
        ref={dialogRef}
        aria-label="All modules"
        className="m-0 mt-auto h-[85dvh] w-full max-w-none rounded-t-lg border border-line bg-midnight-900 p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-sm font-medium">All modules</p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close menu"
            className="flex size-10 items-center justify-center rounded-md text-ink-muted hover:bg-midnight-800"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-4">
          <NavLinks onNavigate={() => dialogRef.current?.close()} />
          <div className="mt-6"><InstallButton /></div>
        </div>
      </dialog>
    </>
  );
}
