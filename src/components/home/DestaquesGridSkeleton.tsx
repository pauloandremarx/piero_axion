import ProductCarouselSkeleton from './ProductCarouselSkeleton';

export default function DestaquesGridSkeleton() {
  return (
    <section className="section-space space-y-14">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="space-y-5">
          <div className="min-h-[52svh] w-full animate-pulse bg-[#d8cdc1] desktop:min-h-[62svh]" />
          <ProductCarouselSkeleton />
        </div>
      ))}
    </section>
  );
}
