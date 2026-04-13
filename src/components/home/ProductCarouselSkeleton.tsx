import ProductCardSkeleton from '@/components/produtos/ProductCardSkeleton';

export default function ProductCarouselSkeleton() {
  return (
    <div className="px-[1em]">
      <div className="mb-4 flex items-center justify-end gap-2">
        <div className="h-10 w-10 animate-pulse border border-noir/8 bg-[#f2ebe3]" />
        <div className="h-10 w-10 animate-pulse border border-noir/8 bg-[#f2ebe3]" />
      </div>
      <div className="overflow-hidden">
        <div className="flex items-stretch gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="min-w-0 flex-[0_0_82%] tablet:flex-[0_0_42%] desktop:flex-[0_0_24%]"
            >
              <div className="h-full">
                <ProductCardSkeleton />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
