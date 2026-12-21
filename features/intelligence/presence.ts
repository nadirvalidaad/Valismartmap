import type { Business } from "@/types/domain";

export type CheckStatus = "ok" | "missing" | "attention";

export interface PresenceCheck {
  key: string;
  label: string;
  status: CheckStatus;
  detail: string;
  /** What to do about it; absent when status is ok. */
  recommendation?: string;
}

export interface PresenceReport {
  checks: PresenceCheck[];
  counts: Record<CheckStatus, number>;
}

const STALE_DAYS = 180;
const SHORT_DESCRIPTION = 40;

/**
 * Digital Presence Scanner v0.
 * Looks ONLY at the profile fields stored in VALI. It does not visit websites
 * or social pages, so it cannot say anything about a business's real online
 * presence beyond what its profile records.
 */
export function analyzePresence(b: Business, now: Date = new Date()): PresenceReport {
  const checks: PresenceCheck[] = [];
  const add = (c: PresenceCheck) => checks.push(c);

  if (!b.website) {
    add({ key: "website", label: "Website", status: "missing", detail: "No website is recorded on this profile.", recommendation: "Add your website or main social page so customers can learn more." });
  } else if (!/^https:\/\//i.test(b.website)) {
    add({ key: "website", label: "Website", status: "attention", detail: "The website address does not use https.", recommendation: "Use the https:// version of the address if your site supports it." });
  } else {
    add({ key: "website", label: "Website", status: "ok", detail: "A secure (https) website is recorded." });
  }

  add(
    b.phone
      ? { key: "phone", label: "Public phone", status: "ok", detail: "A public phone number is recorded." }
      : { key: "phone", label: "Public phone", status: "missing", detail: "No public phone number is recorded.", recommendation: "Add a number customers can call." },
  );

  add(
    b.openingHours
      ? { key: "hours", label: "Opening hours", status: "ok", detail: "Opening hours are recorded." }
      : { key: "hours", label: "Opening hours", status: "missing", detail: "No opening hours are recorded.", recommendation: "Add opening hours so people know when to visit." },
  );

  const desc = b.description?.trim() ?? "";
  if (!desc) {
    add({ key: "description", label: "Description", status: "missing", detail: "There is no description.", recommendation: "Describe what the business offers in a sentence or two." });
  } else if (desc.length < SHORT_DESCRIPTION) {
    add({ key: "description", label: "Description", status: "attention", detail: `The description is very short (${desc.length} characters).`, recommendation: "Add what you sell or do and who you serve." });
  } else {
    add({ key: "description", label: "Description", status: "ok", detail: "A description is recorded." });
  }

  add(
    b.locality && b.location
      ? { key: "location", label: "Location", status: "ok", detail: "Locality and map position are recorded." }
      : !b.locality && !b.location
        ? { key: "location", label: "Location", status: "missing", detail: "Neither locality nor map position is recorded.", recommendation: "Add the locality so people can find you." }
        : { key: "location", label: "Location", status: "attention", detail: b.locality ? "Locality is recorded but there is no map position." : "Map position is recorded but there is no locality.", recommendation: b.locality ? "A map position will be addable once maps are connected." : "Add the locality name." },
  );

  add(
    b.ownerConfirmed
      ? { key: "owner", label: "Owner confirmation", status: "ok", detail: "The owner has confirmed this profile." }
      : { key: "owner", label: "Owner confirmation", status: "attention", detail: "This profile is not owner-confirmed, so visitors see it as unverified.", recommendation: "Claim the profile once verification is available." },
  );

  if (!b.provenance.lastCheckedAt) {
    add({ key: "freshness", label: "Freshness", status: "attention", detail: "This profile has never been checked against a source.", recommendation: "Have the details re-checked and dated." });
  } else {
    const days = Math.floor((now.getTime() - new Date(b.provenance.lastCheckedAt).getTime()) / 86_400_000);
    add(
      days > STALE_DAYS
        ? { key: "freshness", label: "Freshness", status: "attention", detail: `Last checked ${days} days ago.`, recommendation: "Re-check the details; they may be out of date." }
        : { key: "freshness", label: "Freshness", status: "ok", detail: `Last checked ${Math.max(days, 0)} days ago.` },
    );
  }

  const counts: Record<CheckStatus, number> = { ok: 0, missing: 0, attention: 0 };
  for (const c of checks) counts[c.status] += 1;
  return { checks, counts };
}

/** Recommendations in priority order: missing information first, then items needing attention. */
export function prioritizedActions(report: PresenceReport): PresenceCheck[] {
  const rank = { missing: 0, attention: 1, ok: 2 } as const;
  return report.checks.filter((c) => c.recommendation).sort((a, b) => rank[a.status] - rank[b.status]);
}
