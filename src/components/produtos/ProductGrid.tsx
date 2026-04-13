import type { Product } from '@/types/domain';
import type { ProductCardTone } from '@/types/ui';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  highlight?: string;
  tone?: ProductCardTone;
}

export default function ProductGrid({ products, highlight = '', tone = 'light' }: ProductGridProps) {
  return (
    <div className="relative z-0 min-w-0 grid gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
      {products.map((product: Product) => (
        <ProductCard key={product.id} product={product} highlight={highlight} tone={tone} />
      ))}
    </div>
  );
}
