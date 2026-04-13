import { useEffect } from 'react';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useFilteredProducts } from './useFilteredProducts';
import type { Product } from '@/types/domain';

interface UseSearchResultsResult {
  products: Product[];
  isHydrating: boolean;
}

export function useSearchResults(query: string): UseSearchResultsResult {
  const setSearchQuery = useCatalogStore((state) => state.setSearchQuery);
  const isHydrating = useCatalogStore((state) => state.isHydrating);
  const products = useFilteredProducts({ name: query });

  useEffect(() => {
    setSearchQuery(query);
  }, [query, setSearchQuery]);

  return { products, isHydrating };
}
