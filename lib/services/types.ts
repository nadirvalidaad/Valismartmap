import type { Business, Category, City, DataMode } from "@/types/domain";

export interface BusinessSearchParams {
  query?: string;
  cityId?: string;
  categorySlug?: string;
  limit?: number;
}

export interface BusinessRepository {
  search(params: BusinessSearchParams): Promise<Business[]>;
  getById(id: string): Promise<Business | null>;
}

export interface CityRepository {
  list(): Promise<City[]>;
  getById(id: string): Promise<City | null>;
}

export interface CategoryRepository {
  list(): Promise<Category[]>;
}

export interface Repositories {
  /** "demo" means all data comes from clearly labelled sample records. */
  mode: DataMode;
  businesses: BusinessRepository;
  cities: CityRepository;
  categories: CategoryRepository;
}
