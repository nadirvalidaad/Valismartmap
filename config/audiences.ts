export interface Audience {
  id: "consumers" | "businesses" | "agencies" | "enterprises";
  title: string;
  summary: string;
  href: string;
  cta: string;
}

export const AUDIENCES: Audience[] = [
  {
    id: "consumers",
    title: "People",
    summary: "Discover businesses, services, places and events near you.",
    href: "/discover",
    cta: "Start discovering",
  },
  {
    id: "businesses",
    title: "Business owners",
    summary: "Build a structured digital identity and manage your customer presence.",
    href: "/business",
    cta: "Claim your business",
  },
  {
    id: "agencies",
    title: "Agencies & freelancers",
    summary: "Research prospects, organise leads and manage client work.",
    href: "/leads",
    cta: "Explore lead tools",
  },
  {
    id: "enterprises",
    title: "Enterprises",
    summary: "Source-aware location insights and structured city reports.",
    href: "/intelligence",
    cta: "See intelligence",
  },
];
