import type { Product } from '@/types/domain';

export const getProductBadges = (product: Product): string[] => {
  const badges = [];

  if (product.exclusive) badges.push('Exclusivo');
  if (product.isNew) badges.push('Novidade');
  if (product.featured) badges.push('Destaque');

  return badges;
};

export const getRelatedProducts = (products: Product[], product: Product): Product[] =>
  products
    .filter(
      (item: Product) =>
        item.id !== product.id &&
        (item.category === product.category || item.subcategory === product.subcategory),
    )
    .slice(0, 4);
