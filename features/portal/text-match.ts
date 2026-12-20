import type { Business } from "@/types/domain";

const STOPWORDS = new Set(["the", "and", "of", "pvt", "ltd", "private", "limited", "co", "company"]);

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t));
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

const sameToken = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && editDistanceAtMostOne(a, b));

/** Token-overlap similarity (Dice coefficient) in [0, 1], tolerant of one-letter typos in longer words. */
export function similarity(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (ta.length === 0 || tb.length === 0) return 0;
  const used = new Set<number>();
  let shared = 0;
  for (const x of ta) {
    const idx = tb.findIndex((y, i) => !used.has(i) && sameToken(x, y));
    if (idx >= 0) {
      used.add(idx);
      shared += 1;
    }
  }
  return (2 * shared) / (ta.length + tb.length);
}

export type MatchKind = "possible_duplicate" | "possible_match";

export interface BusinessMatch {
  business: Business;
  score: number;
  kind: MatchKind;
}

export const DUPLICATE_THRESHOLD = 0.85;
export const MATCH_THRESHOLD = 0.5;

/** Candidate matches for a name read from a sign. Restricts to one city when given. Never claims identity. */
export function findMatches(name: string, candidates: Business[], cityId?: string, limit = 5): BusinessMatch[] {
  return candidates
    .filter((b) => !cityId || b.cityId === cityId)
    .map((business) => ({ business, score: similarity(name, business.name) }))
    .filter((m) => m.score >= MATCH_THRESHOLD)
    .map((m) => ({ ...m, kind: (m.score >= DUPLICATE_THRESHOLD ? "possible_duplicate" : "possible_match") as MatchKind }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Best guess at a business name: the first non-empty line of the sign text. */
export function suggestName(signText: string): string {
  const line = signText.split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? "";
  return line.slice(0, 200);
}
