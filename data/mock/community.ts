import type { Post } from "@/features/community/community-store";

/** SAMPLE POSTS ONLY: fictional, written to exercise the community UI. They are not from real people. */
export const SAMPLE_POSTS: Post[] = [
  { id: "sample-1", type: "question", title: "Any good maths tutor for class 10?", body: "Looking for suggestions for a maths tutor or coaching centre. Preferably with small batches.", cityId: "demo-city-meerut", createdAt: "2026-12-10T09:00:00.000Z", author: "sample" },
  { id: "sample-2", type: "recommendation", title: "Reliable place for bike servicing", body: "Share your recommendations for honest, fairly priced two-wheeler servicing in your area.", cityId: "demo-city-meerut", createdAt: "2026-12-12T11:30:00.000Z", author: "sample" },
  { id: "sample-3", type: "event", title: "Neighbourhood clean-up morning", body: "Volunteers meet at the park gate with gloves and bags. Everyone is welcome.", cityId: "demo-city-delhi", createdAt: "2026-12-14T08:00:00.000Z", eventDate: "2027-01-10", author: "sample" },
  { id: "sample-4", type: "issue", title: "Streetlight not working on the main road", body: "The light near the crossing has been off for several days. How do people usually report this to the municipal office?", cityId: "demo-city-singapore", createdAt: "2026-12-15T18:45:00.000Z", author: "sample" },
];
