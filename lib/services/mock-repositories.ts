import { CATEGORIES, DEMO_BUSINESSES, DEMO_CITIES } from "@/data/mock/demo-data";
import type { Repositories } from "./types";

const DEFAULT_LIMIT = 20;

export function createMockRepositories(): Repositories {
  return {
    mode: "demo",
    businesses: {
      async search({ query, cityId, categorySlug, limit = DEFAULT_LIMIT }) {
        const q = query?.trim().toLowerCase();
        return DEMO_BUSINESSES.filter((b) => {
          if (cityId && b.cityId !== cityId) return false;
          if (categorySlug && b.categorySlug !== categorySlug) return false;
          if (!q) return true;
          const city = DEMO_CITIES.find((c) => c.id === b.cityId)?.name ?? "";
          const category = CATEGORIES.find((c) => c.slug === b.categorySlug)?.labels.en ?? "";
          return [b.name, b.locality ?? "", city, category].some((v) => v.toLowerCase().includes(q));
        }).slice(0, Math.max(0, limit));
      },
      async getById(id) {
        return DEMO_BUSINESSES.find((b) => b.id === id) ?? null;
      },
    },
    cities: {
      async list() {
        return DEMO_CITIES;
      },
      async getById(id) {
        return DEMO_CITIES.find((c) => c.id === id) ?? null;
      },
    },
    categories: {
      async list() {
        return CATEGORIES;
      },
    },
  };
}
