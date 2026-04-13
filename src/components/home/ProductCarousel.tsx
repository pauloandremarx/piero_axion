import { ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import ProductCard from '@/components/produtos/ProductCard';
import type { Product } from '@/types/domain';

interface ProductCarouselProps {
  products: Product[];
}

export default function ProductCarousel({ products }: ProductCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: false,
    dragFree: true,
    containScroll: 'trimSnaps',
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateControls = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateControls();
    emblaApi.on('select', updateControls);
    emblaApi.on('reInit', updateControls);

    return () => {
      emblaApi.off('select', updateControls);
      emblaApi.off('reInit', updateControls);
    };
  }, [emblaApi, updateControls]);

  return (
    <div className="px-[1em]">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          disabled={!canScrollPrev}
          className="flex h-10 w-10 items-center justify-center border border-noir/10 text-noir transition disabled:opacity-30"
          aria-label="Anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          disabled={!canScrollNext}
          className="flex h-10 w-10 items-center justify-center border border-noir/10 text-noir transition disabled:opacity-30"
          aria-label="Próximo"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex items-stretch gap-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="min-w-0 flex-[0_0_82%] tablet:flex-[0_0_42%] desktop:flex-[0_0_24%]"
            >
              <div className="h-full">
                <ProductCard product={product} variant="detailed" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
