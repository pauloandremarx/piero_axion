import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { categories as seededCategories } from '@/data/categories';
import { products as seededProducts } from '@/data/products';
import type { CatalogFilters } from '@/types/domain';
import type { CatalogStore } from '@/types/stores';

export const DEFAULT_CATALOG_PRICE_RANGE: CatalogFilters['priceRange'] = [0, 10000];
const CATALOG_STORE_VERSION = 2;

export const initialFilters: CatalogFilters = {
  gender: 'Todos',
  subcategory: 'Todas',
  priceRange: DEFAULT_CATALOG_PRICE_RANGE,
  name: '',
  sort: 'featured',
};

function sanitizeCatalogFilters(filters?: Partial<CatalogFilters>): CatalogFilters {
  const minPrice = Number(filters?.priceRange?.[0]);
  const maxPrice = Number(filters?.priceRange?.[1]);
  const safeMinPrice = Number.isFinite(minPrice) ? Math.max(0, minPrice) : DEFAULT_CATALOG_PRICE_RANGE[0];
  const safeMaxPrice = Number.isFinite(maxPrice)
    ? Math.max(safeMinPrice, maxPrice)
    : DEFAULT_CATALOG_PRICE_RANGE[1];

  return {
    gender:
      filters?.gender === 'Homem' || filters?.gender === 'Mulher' || filters?.gender === 'Todos'
        ? filters.gender
        : initialFilters.gender,
    subcategory:
      typeof filters?.subcategory === 'string' ? filters.subcategory : initialFilters.subcategory,
    priceRange: [safeMinPrice, safeMaxPrice],
    name: typeof filters?.name === 'string' ? filters.name : initialFilters.name,
    sort:
      filters?.sort === 'featured' ||
      filters?.sort === 'price-asc' ||
      filters?.sort === 'price-desc' ||
      filters?.sort === 'name'
        ? filters.sort
        : initialFilters.sort,
  };
}

function sanitizePersistedCatalogState(
  state?: Partial<CatalogStore>,
): Pick<CatalogStore, 'searchQuery' | 'filters' | 'currentPage'> {
  const currentPage = Number(state?.currentPage);

  return {
    searchQuery: typeof state?.searchQuery === 'string' ? state.searchQuery : '',
    filters: sanitizeCatalogFilters(state?.filters),
    currentPage: Number.isInteger(currentPage) && currentPage > 0 ? currentPage : 1,
  };
}

export const useCatalogStore = create<CatalogStore>()(
  persist(
    (set) => ({
      products: seededProducts,
      categories: seededCategories,
      searchQuery: '',
      filters: initialFilters,
      currentPage: 1,
      pageSize: 8,
      isHydrating: false,
      hydrateCatalog: (products, categories) => {
        set({ products, categories, isHydrating: false });
      },
      setSearchQuery: (searchQuery: string) => set({ searchQuery, currentPage: 1 }),
      setFilter: (key, value) =>
        set((state) => ({ filters: { ...state.filters, [key]: value }, currentPage: 1 })),
      resetFilters: () => set({ filters: initialFilters, currentPage: 1 }),
      setCurrentPage: (currentPage: number) => set({ currentPage }),
      nextPage: () => set((state) => ({ currentPage: state.currentPage + 1 })),
    }),
    {
      name: 'piero-axiom-catalog',
      version: CATALOG_STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState) => sanitizePersistedCatalogState(persistedState as Partial<CatalogStore>),
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        filters: state.filters,
        currentPage: state.currentPage,
      }),
    },
  ),
);
