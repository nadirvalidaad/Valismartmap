import { tokenize } from "./text-match";

/** Keyword hints per category slug. A suggestion is a hint to check, never a fact. */
const KEYWORDS: Record<string, string[]> = {
  "food-dining": ["restaurant", "cafe", "dhaba", "sweets", "sweet", "bakery", "biryani", "pizza", "tea", "juice", "foods", "kitchen", "caterers"],
  "shopping-retail": ["store", "stores", "mart", "traders", "garments", "cloth", "clothes", "collection", "boutique", "electronics", "mobile", "general", "supermarket"],
  healthcare: ["clinic", "hospital", "pharmacy", "medical", "dental", "diagnostic", "pathology", "nursing", "chemist", "eye"],
  "beauty-wellness": ["salon", "parlour", "parlor", "beauty", "spa", "makeup", "wellness"],
  education: ["school", "tutorial", "tutorials", "classes", "coaching", "institute", "academy", "college", "education", "tuition"],
  automobile: ["motors", "garage", "workshop", "auto", "tyre", "tyres", "tire", "tires", "car", "bike", "automobiles", "showroom"],
  "home-services": ["plumber", "plumbing", "electrician", "repair", "repairs", "carpenter", "cleaning", "pest", "interiors"],
  "professional-services": ["advocate", "law", "associates", "consultants", "consultancy", "accountant", "architects", "chartered"],
  finance: ["bank", "finance", "insurance", "loans", "capital", "credit"],
  "real-estate": ["properties", "realty", "estate", "builders", "developers", "plots"],
  hospitality: ["hotel", "lodge", "resort", "guest", "inn", "banquet"],
  travel: ["travels", "tours", "tour", "tourism", "holidays", "tickets"],
  entertainment: ["cinema", "theatre", "theater", "games", "gaming", "multiplex"],
  sports: ["sports", "cricket", "fitness", "gym", "stadium", "badminton"],
  agriculture: ["agro", "agri", "seeds", "fertilizer", "fertilizers", "farm", "farms", "kisan"],
  industrial: ["industries", "industrial", "manufacturers", "works", "engineering", "steel", "plastics", "fabrication"],
  technology: ["software", "tech", "technologies", "computers", "infotech", "systems", "solutions", "digital", "cyber"],
};

export interface CategorySuggestion {
  slug: string;
  matched: string[];
}

/** Ranked keyword-based suggestions, limited to slugs that exist in the current taxonomy. Empty when nothing matches. */
export function suggestCategories(text: string, availableSlugs: string[], limit = 3): CategorySuggestion[] {
  const tokens = new Set(tokenize(text));
  return availableSlugs
    .map((slug) => ({ slug, matched: (KEYWORDS[slug] ?? []).filter((k) => tokens.has(k)) }))
    .filter((s) => s.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, limit);
}
