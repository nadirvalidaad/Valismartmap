import { Search } from "lucide-react";

/** GET form so it works without JavaScript and results are linkable. */
export function SearchForm({ size = "md", defaultValue }: { size?: "md" | "lg"; defaultValue?: string }) {
  return (
    <form action="/search" role="search" className="relative w-full">
      <label htmlFor={`q-${size}`} className="sr-only">
        Search businesses, services and cities
      </label>
      <Search
        aria-hidden="true"
        size={size === "lg" ? 20 : 16}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
      />
      <input
        id={`q-${size}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search businesses, services, cities…"
        className={
          size === "lg"
            ? "h-14 w-full rounded-lg border border-line-strong bg-midnight-900 pl-12 pr-28 text-base text-ink placeholder:text-ink-faint"
            : "h-10 w-full rounded-md border border-line bg-midnight-900 pl-10 pr-3 text-sm text-ink placeholder:text-ink-faint"
        }
      />
      {size === "lg" && (
        <button
          type="submit"
          className="absolute right-2 top-1/2 min-h-10 -translate-y-1/2 rounded-md bg-signal-400 px-4 text-sm font-medium text-midnight-950 hover:bg-signal-300"
        >
          Search
        </button>
      )}
    </form>
  );
}
