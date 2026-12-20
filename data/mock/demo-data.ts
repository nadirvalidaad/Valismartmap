import type { Business, Category, City, Provenance } from "@/types/domain";

/**
 * DEMO / SAMPLE DATA ONLY.
 * Every record below is fictional. It exists to exercise the UI and the
 * repository interfaces. It must never be presented as real business
 * information. Real cities are used only as location labels.
 */
const demo: Provenance = { origin: "demo" };

export const DEMO_CITIES: City[] = [
  { id: "demo-city-meerut", name: "Meerut", center: { lat: 28.98, lng: 77.71 }, region: "Uttar Pradesh", countryCode: "IN", timeZone: "Asia/Kolkata", provenance: demo },
  { id: "demo-city-delhi", name: "Delhi", center: { lat: 28.61, lng: 77.21 }, region: "Delhi", countryCode: "IN", timeZone: "Asia/Kolkata", provenance: demo },
  { id: "demo-city-singapore", name: "Singapore", center: { lat: 1.35, lng: 103.82 }, region: "Singapore", countryCode: "SG", timeZone: "Asia/Singapore", provenance: demo },
  { id: "demo-city-dubai", name: "Dubai", center: { lat: 25.2, lng: 55.27 }, region: "Dubai", countryCode: "AE", timeZone: "Asia/Dubai", provenance: demo },
];

export const CATEGORIES: Category[] = [
  { slug: "food-dining", labels: { en: "Food & dining", hi: "खान-पान" } },
  { slug: "shopping-retail", labels: { en: "Shopping & retail", hi: "खरीदारी" } },
  { slug: "healthcare", labels: { en: "Healthcare", hi: "स्वास्थ्य सेवा" } },
  { slug: "beauty-wellness", labels: { en: "Beauty & wellness" } },
  { slug: "education", labels: { en: "Education", hi: "शिक्षा" } },
  { slug: "automobile", labels: { en: "Automobile" } },
  { slug: "home-services", labels: { en: "Home services" } },
  { slug: "professional-services", labels: { en: "Professional services" } },
  { slug: "finance", labels: { en: "Finance" } },
  { slug: "real-estate", labels: { en: "Real estate" } },
  { slug: "hospitality", labels: { en: "Hospitality" } },
  { slug: "travel", labels: { en: "Travel" } },
  { slug: "entertainment", labels: { en: "Entertainment" } },
  { slug: "sports", labels: { en: "Sports" } },
  { slug: "agriculture", labels: { en: "Agriculture" } },
  { slug: "industrial", labels: { en: "Industrial" } },
  { slug: "technology", labels: { en: "Technology" } },
  { slug: "other", labels: { en: "Other" } },
];

export const DEMO_BUSINESSES: Business[] = [
  { id: "demo-biz-1", name: "Sample Sweet House", categorySlug: "food-dining", cityId: "demo-city-meerut", locality: "Sample locality A", verification: "unverified", provenance: demo },
  { id: "demo-biz-2", name: "Sample Tutorial Centre", categorySlug: "education", cityId: "demo-city-meerut", locality: "Sample locality B", verification: "unverified", provenance: demo },
  { id: "demo-biz-3", name: "Sample Auto Workshop", categorySlug: "automobile", cityId: "demo-city-meerut", locality: "Sample locality C", verification: "unverified", provenance: demo },
  { id: "demo-biz-4", name: "Sample Sports Supplies", categorySlug: "sports", cityId: "demo-city-delhi", locality: "Sample locality D", verification: "unverified", provenance: demo },
  { id: "demo-biz-5", name: "Sample Software Studio", categorySlug: "technology", cityId: "demo-city-singapore", locality: "Sample locality E", verification: "unverified", provenance: demo },
  { id: "demo-biz-6", name: "Sample Tour Desk", categorySlug: "travel", cityId: "demo-city-dubai", locality: "Sample locality F", verification: "unverified", provenance: demo },
];
