import { Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useUIStore } from '@/stores/useUIStore';
import { useEffect, useMemo, useState } from 'react';
import FallbackImage from './FallbackImage';
import HighlightText from './HighlightText';
import type { Product } from '@/types/domain';

export default function SearchOverlay() {
  const searchOpen = useUIStore((state) => state.searchOpen);
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);
  const products = useCatalogStore((state) => state.products);
  const searchQuery = useCatalogStore((state) => state.searchQuery);
  const setSearchQuery = useCatalogStore((state) => state.setSearchQuery);
  const [value, setValue] = useState(searchQuery);
  const debouncedValue = useDebouncedValue(value, 180);

  useEffect(() => {
    if (!searchOpen) return;
    setValue(searchQuery);
  }, [searchOpen, searchQuery]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [searchOpen]);

  useEffect(() => {
    setSearchQuery(debouncedValue);
  }, [debouncedValue, setSearchQuery]);

  const results = useMemo(() => {
    const normalized = debouncedValue.trim().toLowerCase();
    if (!normalized) return [];

    return products
      .filter(
        (product: Product) =>
          product.name.toLowerCase().includes(normalized) ||
          product.subcategory.toLowerCase().includes(normalized),
      )
      .slice(0, 6);
  }, [debouncedValue, products]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-white">
      <div className="flex h-screen w-full flex-col overflow-hidden px-[1em] py-6 tablet:py-8">
        <div className="flex items-center justify-between border-b border-noir/10 pb-4 text-noir">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-tobacco">Buscar peça</p>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="flex h-10 w-10 items-center justify-center border border-noir/10 text-noir/70 transition hover:bg-black/[0.03] hover:text-noir"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col pt-8">
          <label className="flex items-center gap-4 border-b border-noir/12 pb-4 text-noir">
            <Search className="h-5 w-5 text-tobacco" />
            <input
              autoFocus
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Buscar por nome da peça"
              className="w-full border-0 bg-transparent font-display text-3xl outline-none ring-0 placeholder:text-noir/28 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 tablet:text-5xl"
            />
          </label>

          <div className="mt-8 min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="grid gap-3">
            {results.length ? (
              results.map((product: Product) => (
                <Link
                  key={product.id}
                  to={`/produto/${product.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="grid grid-cols-[78px_1fr_auto] items-center gap-4 border-b border-noir/10 py-3 text-noir transition hover:bg-black/[0.02]"
                >
                  <FallbackImage
                    src={product.images[0]}
                    alt={product.name}
                    fallbackLabel={`Piero Axiom ${product.gender} ${product.subcategory} ${product.name}`}
                    className="h-24 w-[78px] object-cover"
                  />
                <div>
                    <p className="font-display text-2xl">
                      <HighlightText text={product.name} query={debouncedValue} />
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-noir/45">
                      {product.gender} · {product.subcategory}
                    </p>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.24em] text-tobacco">Ver peça</span>
                </Link>
              ))
            ) : debouncedValue ? (
              <div className="border-b border-noir/10 py-6 text-sm text-noir/56">
                Nenhuma peça encontrada para esse termo.
              </div>
            ) : (
              <div className="border-b border-noir/10 py-6 text-sm text-noir/56">
                Digite para buscar peças da coleção em tempo real.
              </div>
            )}
            </div>
          </div>

          {debouncedValue ? (
            <div className="mt-8 flex-shrink-0">
              <Link
                to={`/busca?q=${encodeURIComponent(debouncedValue)}`}
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-11 items-center justify-center border border-noir/12 px-6 text-[11px] font-semibold uppercase tracking-[0.28em] text-noir transition hover:bg-black/[0.03]"
              >
                Ver resultado completo
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
