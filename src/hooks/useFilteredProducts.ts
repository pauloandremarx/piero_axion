import { useMemo } from 'react';
import { useCatalogStore } from '@/stores/useCatalogStore';
import type { CatalogFilters, Product } from '@/types/domain';

export function useFilteredProducts(extraFilters: Partial<CatalogFilters> = {}): Product[] {
  const products = useCatalogStore((state) => state.products);
  const filters = useCatalogStore((state) => state.filters);
  const searchQuery = useCatalogStore((state) => state.searchQuery);

  return useMemo(() => {
    const active = {
      ...filters,
      ...extraFilters,
    };

    return products
      .filter((product: Product) => {
        const matchGender = active.gender === 'Todos' || product.gender === active.gender;
        const matchCategory =
          active.subcategory === 'Todas' || product.subcategory === active.subcategory;
        const matchPrice = product.price >= active.priceRange[0] && product.price <= active.priceRange[1];
        const search = (active.name || searchQuery).trim().toLowerCase();
        const matchName =
          !search ||
          product.name.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search);

        return matchGender && matchCategory && matchPrice && matchName;
      })
      .sort((a: Product, b: Product) => {
        if (active.sort === 'price-asc') return a.price - b.price;
        if (active.sort === 'price-desc') return b.price - a.price;
        if (active.sort === 'name') return a.name.localeCompare(b.name);
        return Number(b.featured) - Number(a.featured) || Number(b.isNew) - Number(a.isNew);
      });
  }, [extraFilters, filters, products, searchQuery]);
}
