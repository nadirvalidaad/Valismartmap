import type { Business } from "@/types/domain";

export interface ComplementRule {
  slug: string;
  /** Plain-language reason shown to the user; this is the explanation for the suggestion. */
  reason: string;
}

/**
 * Opportunity Scout v0: transparent category-pairing rules. These are
 * hypotheses about where two kinds of business MAY be useful to each other.
 * They are not evidence that any specific business wants to connect.
 */
export const COMPLEMENTS: Record<string, ComplementRule[]> = {
  "food-dining": [
    { slug: "agriculture", reason: "Food businesses often source ingredients from agricultural suppliers." },
    { slug: "hospitality", reason: "Hotels and banquet halls may need food services or catering." },
    { slug: "industrial", reason: "Kitchen and packaging equipment can come from industrial suppliers." },
  ],
  automobile: [
    { slug: "industrial", reason: "Parts and components are often supplied by industrial manufacturers." },
    { slug: "finance", reason: "Vehicle buyers often need loans or insurance." },
  ],
  education: [
    { slug: "technology", reason: "Education providers may use software or IT services." },
    { slug: "professional-services", reason: "Institutions may need accounting or legal support." },
  ],
  healthcare: [
    { slug: "industrial", reason: "Medical equipment and supplies may come from industrial suppliers." },
    { slug: "technology", reason: "Clinics may use appointment and records software." },
  ],
  "real-estate": [
    { slug: "finance", reason: "Property deals commonly involve loans and insurance." },
    { slug: "home-services", reason: "Properties need repairs, cleaning and maintenance." },
    { slug: "professional-services", reason: "Transactions often need legal and architectural support." },
  ],
  hospitality: [
    { slug: "travel", reason: "Travel agencies can send guests to hotels and lodges." },
    { slug: "food-dining", reason: "Guests need dining, and venues may partner with caterers." },
    { slug: "entertainment", reason: "Entertainment venues can complement a stay." },
  ],
  travel: [
    { slug: "hospitality", reason: "Travel packages usually include accommodation." },
    { slug: "finance", reason: "Travellers may need forex or travel insurance." },
  ],
  technology: [
    { slug: "professional-services", reason: "Service firms are common buyers of software and IT work." },
    { slug: "education", reason: "Schools and institutes are common buyers of educational technology." },
    { slug: "industrial", reason: "Manufacturers often need automation and software." },
  ],
  agriculture: [
    { slug: "food-dining", reason: "Restaurants and food makers buy produce and raw materials." },
    { slug: "industrial", reason: "Processing and equipment suppliers serve agriculture." },
    { slug: "shopping-retail", reason: "Retailers can distribute agricultural products." },
  ],
  industrial: [
    { slug: "agriculture", reason: "Agricultural businesses buy machinery and materials." },
    { slug: "automobile", reason: "Automobile businesses buy parts and components." },
    { slug: "shopping-retail", reason: "Retailers can distribute manufactured goods." },
  ],
  "shopping-retail": [
    { slug: "industrial", reason: "Manufacturers can supply goods to retailers." },
    { slug: "technology", reason: "Retailers may need billing and inventory software." },
    { slug: "finance", reason: "Retailers may need payment and credit services." },
  ],
  "home-services": [
    { slug: "real-estate", reason: "Property owners and agents need maintenance services." },
    { slug: "shopping-retail", reason: "Suppliers of tools and materials serve service providers." },
  ],
  "beauty-wellness": [
    { slug: "shopping-retail", reason: "Retailers can supply beauty and wellness products." },
    { slug: "healthcare", reason: "Wellness and healthcare services can refer clients to each other." },
  ],
  sports: [
    { slug: "shopping-retail", reason: "Sports shops supply equipment to clubs and academies." },
    { slug: "education", reason: "Coaching and schools overlap with sports training." },
    { slug: "entertainment", reason: "Events and venues host sporting activity." },
  ],
  entertainment: [
    { slug: "hospitality", reason: "Venues and hotels host and attract event audiences." },
    { slug: "travel", reason: "Events draw visitors who book travel." },
    { slug: "sports", reason: "Sports and entertainment events share venues and audiences." },
  ],
  finance: [
    { slug: "real-estate", reason: "Property buyers need loans." },
    { slug: "automobile", reason: "Vehicle buyers need financing and insurance." },
    { slug: "professional-services", reason: "Accountants and advisers work alongside financial services." },
  ],
  "professional-services": [
    { slug: "finance", reason: "Advisers and financial services often refer clients to each other." },
    { slug: "real-estate", reason: "Property transactions need legal and accounting support." },
    { slug: "technology", reason: "Professional firms use IT services." },
  ],
};

export interface Opportunity {
  business: Business;
  reason: string;
  sameCity: boolean;
}

export const MAX_OPPORTUNITIES = 8;

/**
 * Explainable candidates for a business. Each candidate appears once with the
 * first rule that matched it; same-city candidates rank first.
 */
export function findOpportunities(
  target: Business,
  candidates: Business[],
  options: { sameCityOnly?: boolean } = {},
): Opportunity[] {
  const rules = COMPLEMENTS[target.categorySlug] ?? [];
  const out: Array<Opportunity & { order: number }> = [];
  const seen = new Set<string>();
  rules.forEach((rule, order) => {
    for (const b of candidates) {
      if (b.id === target.id || seen.has(b.id) || b.categorySlug !== rule.slug) continue;
      const sameCity = b.cityId === target.cityId;
      if (options.sameCityOnly && !sameCity) continue;
      seen.add(b.id);
      out.push({ business: b, reason: rule.reason, sameCity, order });
    }
  });
  return out
    .sort((a, b) => Number(b.sameCity) - Number(a.sameCity) || a.order - b.order)
    .slice(0, MAX_OPPORTUNITIES)
    .map((o) => ({ business: o.business, reason: o.reason, sameCity: o.sameCity }));
}

export interface IntroContext {
  senderBusiness: string;
  senderCategory: string;
  senderCity: string;
  targetBusiness: string;
  targetCategory: string;
  reason: string;
}

/** A draft the user may edit and send themselves. It contains only facts the user already has; VALI sends nothing. */
export function draftIntro(c: IntroContext): string {
  return [
    `Hello ${c.targetBusiness} team,`,
    "",
    `I run ${c.senderBusiness}, a ${c.senderCategory.toLowerCase()} business in ${c.senderCity}. I came across your ${c.targetCategory.toLowerCase()} listing on VALI SMART MAP and thought there might be a fit: ${c.reason.charAt(0).toLowerCase()}${c.reason.slice(1)}`,
    "",
    "Would you be open to a short conversation to see whether we could help each other?",
    "",
    "Thank you,",
    c.senderBusiness,
  ].join("\n");
}
