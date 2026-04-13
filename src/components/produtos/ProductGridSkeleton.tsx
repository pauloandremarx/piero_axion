import ProductCardSkeleton from './ProductCardSkeleton';

export default function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
