/**
 * Single source of truth for product naming.
 * The product was renamed to VALI SMART MAP on 2026-12-20 (see docs/DEVELOPMENT_LOG.md).
 * Never hard-code the product or module names in components: import them from here.
 */
export const BRAND = {
  name: "VALI SMART MAP",
  shortName: "VALI",
  tagline: "Discover Businesses. Understand Cities. Connect Opportunities.",
  descriptor: "The Living Intelligence Layer of the World",
  description:
    "VALI SMART MAP connects people, businesses, cities, services and opportunities through one shared, source-aware intelligence system.",
} as const;
