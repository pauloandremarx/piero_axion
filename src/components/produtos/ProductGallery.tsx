import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import FallbackImage from '@/components/globais/FallbackImage';

interface ProductGalleryProps {
  images: string[];
  name: string;
  priorityLabel?: string;
}

export default function ProductGallery({ images, name, priorityLabel }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lastIndex = images.length - 1;

  const handlePrev = () => setActive((current) => (current === 0 ? lastIndex : current - 1));
  const handleNext = () => setActive((current) => (current === lastIndex ? 0 : current + 1));

  useEffect(() => {
    if (!lightboxOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      }

      if (event.key === 'ArrowLeft') {
        handlePrev();
      }

      if (event.key === 'ArrowRight') {
        handleNext();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, lastIndex]);

  return (
    <>
    <div className="grid gap-4">
      <div className="relative overflow-hidden bg-white shadow-soft">
        <FallbackImage
          src={images[active]}
          alt={name}
          fallbackLabel={`Piero Axiom ${name}`}
          className="aspect-[4/5] w-full object-cover transition duration-500"
        />
        <button
          type="button"
          onDoubleClick={() => setLightboxOpen(true)}
          onClick={() => setActive(active)}
          className="absolute inset-0 cursor-default"
          aria-label="Ampliar imagem do produto"
        />
        {priorityLabel ? (
          <div className="absolute left-4 top-4 border border-white/25 bg-black/35 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md">
            {priorityLabel}
          </div>
        ) : null}
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/25 text-white backdrop-blur-md"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/25 text-white backdrop-blur-md"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {images.map((image: string, index: number) => (
          <button
            key={image}
            type="button"
            onClick={() => setActive(index)}
            className={`overflow-hidden border transition ${
              index === active ? 'border-noir' : 'border-noir/10'
            }`}
          >
            <FallbackImage
              src={image}
              alt={`${name} ${index + 1}`}
              fallbackLabel={`Piero Axiom ${name} ${index + 1}`}
              className="aspect-square w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
    {lightboxOpen ? (
      <div className="fixed inset-0 z-[170] bg-black/88 backdrop-blur-md animate-in fade-in duration-300">
        <button
          type="button"
          onClick={() => setLightboxOpen(false)}
          className="absolute inset-0"
          aria-label="Fechar imagem ampliada"
        />
        <div className="absolute right-4 top-4 z-10 flex gap-3">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="flex h-11 w-11 items-center justify-center border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="relative z-[1] flex h-full items-center justify-center px-4 py-16">
          {images.length > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
              aria-label="Imagem anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}
          <div className="w-full max-w-6xl overflow-hidden border border-white/12 bg-black/30 shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
            <FallbackImage
              src={images[active]}
              alt={`${name} ampliado`}
              fallbackLabel={`Piero Axiom ${name} ampliado`}
              className="max-h-[85vh] w-full object-contain animate-in zoom-in-95 duration-300"
            />
          </div>
          {images.length > 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/14 bg-white/10 text-white transition hover:bg-white/18"
              aria-label="Próxima imagem"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : null}
          {images.length > 1 ? (
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2 border border-white/12 bg-white/8 px-3 py-2 backdrop-blur-md">
              {images.map((image, index) => (
                <button
                  key={`${image}-lightbox`}
                  type="button"
                  onClick={() => setActive(index)}
                  className={`h-14 w-14 overflow-hidden border transition ${
                    index === active ? 'border-white' : 'border-white/20 opacity-70'
                  }`}
                  aria-label={`Abrir imagem ${index + 1}`}
                >
                  <FallbackImage
                    src={image}
                    alt={`${name} miniatura ${index + 1}`}
                    fallbackLabel={`${name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    ) : null}
    </>
  );
}
