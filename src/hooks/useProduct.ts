import { useMemo } from 'react';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { getRelatedProducts } from '@/utils/productHelpers';
import type { Product } from '@/types/domain';

interface UseProductResult {
  product?: Product;
  relatedProducts: Product[];
  isHydrating: boolean;
}

export function useProduct(slug?: string): UseProductResult {
  const products = useCatalogStore((state) => state.products);
  const isHydrating = useCatalogStore((state) => state.isHydrating);

  return useMemo(() => {
    const product = products.find((item) => item.slug === slug);
    return {
      product,
      relatedProducts: product ? getRelatedProducts(products, product) : [],
      isHydrating,
    };
  }, [isHydrating, products, slug]);
}
