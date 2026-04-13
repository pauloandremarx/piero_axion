import ProductGallerySkeleton from './ProductGallerySkeleton';
import ProductInfoSkeleton from './ProductInfoSkeleton';

export default function ProductPageSkeleton() {
  return (
    <div className="grid gap-6 desktop:grid-cols-[1.05fr_0.95fr]">
      <ProductGallerySkeleton />
      <ProductInfoSkeleton />
    </div>
  );
}
