import Link from "next/link";
import { BRAND } from "@/config/brand";

/** Wordmark with a simple pin-and-pulse glyph. Original mark, not derived from any third-party logo. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="8" fill="var(--color-midnight-800)" stroke="var(--color-line-strong)" />
        <path d="M14 6.5a5.5 5.5 0 0 0-5.5 5.5c0 4 5.5 9.5 5.5 9.5s5.5-5.5 5.5-9.5A5.5 5.5 0 0 0 14 6.5Z" stroke="var(--color-signal-400)" strokeWidth="1.6" />
        <circle cx="14" cy="12" r="1.9" fill="var(--color-signal-400)" />
      </svg>
      <span className="text-sm font-semibold tracking-[0.14em] text-ink">{BRAND.name}</span>
    </Link>
  );
}
