import { Bot, MapPin, Search } from "lucide-react";
import { BRAND } from "@/config/brand";
import { ButtonLink } from "@/components/ui/button";
import { getRepositories } from "@/lib/services";

export async function Hero() {
  const cities = await getRepositories().cities.list();
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-4xl pt-6 text-center lg:pt-14">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-signal-400">{BRAND.descriptor}</p>
      <h1 id="hero-title" className="mt-4 text-balance text-(length:--text-display) font-semibold leading-[1.1] tracking-tight">
        {BRAND.tagline.split(". ").map((part, i, arr) => (
          <span key={part} className={i === 1 ? "block text-signal-400" : "block"}>
            {part}
            {i < arr.length - 1 && !part.endsWith(".") ? "." : ""}
          </span>
        ))}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-ink-muted">{BRAND.description}</p>

      <form action="/search" role="search" className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="hero-q" className="sr-only">Search businesses, services and cities</label>
          <Search aria-hidden="true" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            id="hero-q"
            name="q"
            type="search"
            placeholder="Search businesses, services, cities…"
            className="h-14 w-full rounded-lg border border-line-strong bg-midnight-900 pl-12 pr-4 text-base text-ink placeholder:text-ink-faint"
          />
        </div>
        <div className="relative sm:w-48">
          <label htmlFor="hero-city" className="sr-only">Location</label>
          <MapPin aria-hidden="true" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
          <select
            id="hero-city"
            name="city"
            defaultValue=""
            className="h-14 w-full appearance-none rounded-lg border border-line-strong bg-midnight-900 pl-11 pr-4 text-base text-ink"
          >
            <option value="">Anywhere</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-14 rounded-lg bg-signal-400 px-6 text-base font-medium text-midnight-950 transition-colors hover:bg-signal-300"
        >
          Search
        </button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/ai" variant="secondary">
          <Bot size={18} aria-hidden="true" /> Ask VALI AI
          <span className="rounded-full border border-line-strong px-2 text-xs text-ink-muted">Planned</span>
        </ButtonLink>
        <ButtonLink href="/map" variant="ghost">Open map</ButtonLink>
      </div>
    </section>
  );
}
