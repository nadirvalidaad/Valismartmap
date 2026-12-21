import Link from "next/link";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { SearchForm } from "./top-search";
import { InstallButton } from "@/components/pwa/install-button";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-signal-400 focus:px-3 focus:py-2 focus:text-midnight-950"
      >
        Skip to content
      </a>

      <aside className="hidden border-r border-line bg-midnight-900 lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto p-4">
          <div className="px-1 pt-1">
            <Logo />
          </div>
          <NavLinks />
          <div className="mt-auto pb-2"><InstallButton /></div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-midnight-950/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto hidden w-full max-w-md md:block lg:ml-0">
            <SearchForm />
          </div>
          <Link
            href="/search"
            aria-label="Search"
            className="ml-auto flex size-10 items-center justify-center rounded-md text-ink-muted hover:bg-midnight-800 md:hidden"
          >
            <Search size={18} aria-hidden="true" />
          </Link>
        </header>

        <main id="main" className="flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
