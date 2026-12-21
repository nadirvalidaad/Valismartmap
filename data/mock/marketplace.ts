import type { Provider } from "@/features/marketplace/marketplace-store";

/** SAMPLE PROVIDERS ONLY: fictional, written to exercise the marketplace UI. They are not real businesses. */
export const SAMPLE_PROVIDERS: Provider[] = [
  { id: "prov-1", name: "Sample Home Repairs", cityId: "demo-city-meerut", categorySlug: "home-services", services: ["Plumbing fixes", "Electrical fittings", "Painting touch-ups"], summary: "Fictional provider for small household repair jobs." },
  { id: "prov-2", name: "Sample Math Tutors", cityId: "demo-city-meerut", categorySlug: "education", services: ["School maths tuition", "Exam practice batches"], summary: "Fictional tutoring provider with small batches." },
  { id: "prov-3", name: "Sample Bike Care", cityId: "demo-city-delhi", categorySlug: "automobile", services: ["Two-wheeler servicing", "Tyre change"], summary: "Fictional two-wheeler servicing provider." },
  { id: "prov-4", name: "Sample Web Studio", cityId: "demo-city-singapore", categorySlug: "technology", services: ["Small business websites", "Landing pages"], summary: "Fictional web design provider." },
  { id: "prov-5", name: "Sample Visa Desk", cityId: "demo-city-dubai", categorySlug: "travel", services: ["Document checklist help", "Itinerary planning"], summary: "Fictional travel paperwork helper." },
  { id: "prov-6", name: "Sample Accounts Helper", cityId: "demo-city-delhi", categorySlug: "professional-services", services: ["Bookkeeping", "Invoice formatting"], summary: "Fictional bookkeeping provider." },
];
