import type { LucideIcon } from "lucide-react";
import {
  Bot,
  Briefcase,
  Compass,
  Building2,
  Dna,
  Globe2,
  History,
  Home,
  Landmark,
  Map,
  ScanLine,
  Settings2,
  Store,
  Target,
  Users,
  Workflow,
  LineChart,
} from "lucide-react";

export type ModuleStatus = "live" | "preview" | "planned";
export type ModuleGroup = "core" | "signature" | "growth" | "platform";

export interface ModuleDefinition {
  /** URL slug, e.g. "mirror" -> /mirror */
  slug: string;
  name: string;
  tagline: string;
  description: string;
  group: ModuleGroup;
  status: ModuleStatus;
  /** Roadmap phase in which the module becomes functional. */
  phase: number;
  icon: LucideIcon;
  /** Planned capabilities shown on the placeholder page. */
  capabilities: string[];
  /** Honest note about what is required before this module works. */
  requires?: string;
}

export const MODULES: ModuleDefinition[] = [
  {
    slug: "discover",
    name: "VALI DISCOVER",
    tagline: "Find businesses, services and places.",
    description:
      "Browse an expandable, localisable category taxonomy and discover businesses by location.",
    group: "core",
    status: "planned",
    phase: 2,
    icon: Compass,
    capabilities: [
      "Category taxonomy with regional variants",
      "Filters by category, area and verification status",
      "Map and list switching",
    ],
    requires: "Business data source (owner-submitted, licensed, open data or OpenStreetMap).",
  },
  {
    slug: "map",
    name: "VALI MAP",
    tagline: "Navigate countries, cities and localities.",
    description: "A MapLibre GL JS map with nearby discovery, clustering and business previews.",
    group: "core",
    status: "planned",
    phase: 2,
    icon: Map,
    capabilities: [
      "Country, region, city and locality navigation",
      "Search within the visible map area",
      "Business markers with clustering",
    ],
    requires: "A map tile provider and style URL (NEXT_PUBLIC_MAP_STYLE_URL).",
  },
  {
    slug: "business",
    name: "VALI BUSINESS",
    tagline: "Business profiles, claims and owner tools.",
    description:
      "Business profiles, ownership claims, owner dashboard, offers, reviews with abuse controls and the Business Passport QR.",
    group: "core",
    status: "planned",
    phase: 2,
    icon: Building2,
    capabilities: [
      "Business profile and claim flow",
      "Owner dashboard and profile completeness",
      "Business Passport QR",
    ],
    requires: "Supabase Auth and database (see docs/ENVIRONMENT.md).",
  },
  {
    slug: "mirror",
    name: "VALI MIRROR",
    tagline: "City intelligence from sourced data.",
    description:
      "A digital representation of a city built from properly sourced information, with coverage gaps, data freshness and honest limitations.",
    group: "signature",
    status: "planned",
    phase: 4,
    icon: Landmark,
    capabilities: [
      "City and locality coverage reports",
      "Category and service coverage gaps",
      "Freshness and source transparency",
      "AI explanations of observed patterns",
    ],
    requires: "Real, sourced business and geography data. No city statistics are shown until then.",
  },
  {
    slug: "portal",
    name: "VALI PORTAL",
    tagline: "From a real shop sign to a digital identity.",
    description:
      "Photograph a business sign, extract visible text, suggest a category, check for possible matches and let the owner confirm.",
    group: "signature",
    status: "planned",
    phase: 3,
    icon: ScanLine,
    capabilities: [
      "Camera / photo upload",
      "OCR text extraction (provider interface)",
      "Duplicate detection and claim suggestions",
      "Mandatory user confirmation before anything is published",
    ],
    requires: "An OCR provider and Supabase Storage.",
  },
  {
    slug: "genome",
    name: "VALI BUSINESS GENOME",
    tagline: "A structured, evolving business identity.",
    description:
      "Profile completeness, digital presence review, missing information and complementary business connections.",
    group: "signature",
    status: "planned",
    phase: 2,
    icon: Dna,
    capabilities: [
      "Profile completeness analysis",
      "Source, verification and last-checked tracking",
      "Improvement suggestions",
    ],
    requires: "Business profiles (Phase 2).",
  },
  {
    slug: "world-link",
    name: "VALI WORLD LINK",
    tagline: "Global opportunity network.",
    description:
      "Find suppliers, distributors and agencies across cities and countries and prepare introduction requests. Nothing is sent without explicit approval.",
    group: "signature",
    status: "planned",
    phase: 5,
    icon: Globe2,
    capabilities: [
      "Cross-city business discovery",
      "Translation-ready profiles",
      "Approval-gated introduction requests",
      "Opportunity history",
    ],
  },
  {
    slug: "time-machine",
    name: "VALI TIME MACHINE",
    tagline: "Cities through time.",
    description:
      "Compare dated datasets and explore hypothetical scenarios with explicit assumptions. Scenarios are never forecasts.",
    group: "signature",
    status: "planned",
    phase: 7,
    icon: History,
    capabilities: [
      "Dated city snapshots",
      "Scenario exploration with explainable assumptions",
      "Historical comparisons where licensed data exists",
    ],
  },
  {
    slug: "ai",
    name: "VALI AI AGENT",
    tagline: "Permission-based assistant.",
    description:
      "Understands intent, searches authorised data, cites sources and prepares drafts. It never acts externally without your confirmation.",
    group: "signature",
    status: "planned",
    phase: 3,
    icon: Bot,
    capabilities: [
      "Read, Analyze, Prepare, Execute action levels",
      "Activity history and usage limits",
      "Source references and consent controls",
    ],
    requires: "An AI provider key and a server-side usage ledger. Not connected yet.",
  },
  {
    slug: "intelligence",
    name: "VALI INTELLIGENCE",
    tagline: "Reports, comparisons and scouting.",
    description:
      "City reports, business comparison, Opportunity Scout and the Digital Presence Scanner.",
    group: "growth",
    status: "planned",
    phase: 4,
    icon: LineChart,
    capabilities: ["Business comparison", "Opportunity Scout", "Digital Presence Scanner"],
  },
  {
    slug: "community",
    name: "VALI COMMUNITY",
    tagline: "City feed, events and local help.",
    description:
      "Questions and answers, local recommendations, events, City Missions, issue reporting and moderation tools.",
    group: "growth",
    status: "planned",
    phase: 6,
    icon: Users,
    capabilities: ["City feed and Q&A", "Events and City Missions", "Reporting and moderation"],
  },
  {
    slug: "marketplace",
    name: "VALI MARKETPLACE",
    tagline: "Local service providers and quotes.",
    description:
      "Provider profiles, quote requests and request tracking. Payments are not implemented until providers and legal requirements are in place.",
    group: "growth",
    status: "planned",
    phase: 6,
    icon: Store,
    capabilities: ["Provider profiles", "Quote requests", "Request tracking"],
  },
  {
    slug: "leads",
    name: "VALI LEADS",
    tagline: "Explainable lead discovery.",
    description:
      "Search, saved lead lists, research notes and permitted exports. No scraping of prohibited platforms and no invented contacts.",
    group: "growth",
    status: "planned",
    phase: 5,
    icon: Target,
    capabilities: ["Location and category targeting", "Saved lead lists", "Explainable relevance"],
  },
  {
    slug: "crm",
    name: "VALI CRM",
    tagline: "Pipeline, tasks and follow-ups.",
    description:
      "New, Contacted, Interested, Meeting, Proposal Sent, Converted and Rejected stages with tasks, notes and activity records.",
    group: "growth",
    status: "planned",
    phase: 5,
    icon: Workflow,
    capabilities: ["Pipeline stages", "Tasks and reminders", "Workspace permissions"],
  },
  {
    slug: "agency",
    name: "VALI AGENCY",
    tagline: "Multi-client workspaces.",
    description: "Agency branding, team members, client reports and separate CRM pipelines.",
    group: "platform",
    status: "planned",
    phase: 8,
    icon: Briefcase,
    capabilities: ["Multi-client workspaces", "Team roles", "Client reports"],
  },
  {
    slug: "admin",
    name: "VALI ADMIN",
    tagline: "Operations and trust.",
    description:
      "User and business management, claims, moderation, data sources, AI usage, audit logs and feature flags.",
    group: "platform",
    status: "planned",
    phase: 2,
    icon: Settings2,
    capabilities: ["Claims and verification", "Moderation", "Audit logs and feature flags"],
    requires: "Supabase Auth with database-backed roles.",
  },
];

export const NAV_HOME = { slug: "", name: "VALI HOME", icon: Home } as const;

export const MODULE_GROUP_LABELS: Record<ModuleGroup, string> = {
  core: "Explore",
  signature: "Signature systems",
  growth: "Intelligence & growth",
  platform: "Platform",
};

export function getModule(slug: string): ModuleDefinition | undefined {
  return MODULES.find((m) => m.slug === slug);
}

export function modulesByGroup(group: ModuleGroup): ModuleDefinition[] {
  return MODULES.filter((m) => m.group === group);
}
