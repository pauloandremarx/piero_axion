import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_CATALOG_PRICE_RANGE } from '@/stores/useCatalogStore';
import { useCatalogStore } from '@/stores/useCatalogStore';
import type { CatalogFilters, ProductGender, ProductSubcategory } from '@/types/domain';
import { cn } from '@/utils/cn';

const genders: Array<CatalogFilters['gender']> = ['Todos', 'Homem', 'Mulher'];
const sortOptions: { label: string; value: CatalogFilters['sort'] }[] = [
  { label: 'Destaques', value: 'featured' },
  { label: 'Menor preço', value: 'price-asc' },
  { label: 'Maior preço', value: 'price-desc' },
  { label: 'Nome A-Z', value: 'name' },
];
const stockOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'Com estoque', value: 'in_stock' },
  { label: 'Sem estoque', value: 'out_of_stock' },
] as const;

export interface StorefrontFilters {
  gender: 'Todos' | ProductGender;
  subcategory: 'Todas' | ProductSubcategory;
  priceRange: [number, number];
  name: string;
  sort: CatalogFilters['sort'];
  stock: 'all' | 'in_stock' | 'out_of_stock';
}

interface FiltersPanelProps {
  filters: StorefrontFilters;
  onFilterChange: <K extends keyof StorefrontFilters>(key: K, value: StorefrontFilters[K]) => void;
  onReset: () => void;
}

export default function FiltersPanel({ filters, onFilterChange, onReset }: FiltersPanelProps) {
  const categories = useCatalogStore((state) => state.categories);
  const [minPriceDraft, setMinPriceDraft] = useState('');
  const [maxPriceDraft, setMaxPriceDraft] = useState('');
  const subcategories = useMemo(
    () => ['Todas', ...Array.from(new Set(categories.flatMap((category) => category.subcategories)))],
    [categories],
  );

  useEffect(() => {
    setMinPriceDraft(
      filters.priceRange[0] === DEFAULT_CATALOG_PRICE_RANGE[0] ? '' : String(filters.priceRange[0]),
    );
    setMaxPriceDraft(
      filters.priceRange[1] === DEFAULT_CATALOG_PRICE_RANGE[1] ? '' : String(filters.priceRange[1]),
    );
  }, [filters.priceRange]);

  const parsePriceDraft = (value: string) => {
    const normalized = value.replace(',', '.').trim();
    if (!normalized) return null;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
  };

  const commitMinPrice = (value: string) => {
    const parsed = parsePriceDraft(value);
    const nextMin = parsed ?? DEFAULT_CATALOG_PRICE_RANGE[0];
    const nextMax = Math.max(nextMin, filters.priceRange[1]);
    onFilterChange('priceRange', [nextMin, nextMax]);
  };

  const commitMaxPrice = (value: string) => {
    const parsed = parsePriceDraft(value);
    const nextMax = parsed ?? DEFAULT_CATALOG_PRICE_RANGE[1];
    const nextMin = Math.min(filters.priceRange[0], nextMax);
    onFilterChange('priceRange', [nextMin, nextMax]);
  };

  return (
    <aside className="relative z-30 isolate overflow-hidden h-fit border border-noir/10 bg-white p-6 desktop:sticky desktop:top-24 desktop:z-10 desktop:bg-white/78 desktop:backdrop-blur-xl tablet:p-8">
      <div className="mb-8 flex items-center justify-between border-b border-noir/5 pb-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">Filtros Editoriais</p>
        <button
          type="button"
          onClick={onReset}
          className="text-[10px] font-semibold uppercase tracking-[0.1em] text-noir/40 transition hover:text-noir"
        >
          Limpar Tudo
        </button>
      </div>

      <div className="grid gap-8">
        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Gênero</label>
          <div className="flex flex-wrap gap-2">
            {genders.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onFilterChange('gender', item as ProductGender | 'Todos')}
                className={cn(
                  'h-10 border px-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all',
                  filters.gender === item
                    ? 'border-noir bg-noir text-ivory'
                    : 'border-noir/10 bg-white/50 text-noir/60 hover:border-noir/30 hover:bg-white',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Categorias</label>
          <div className="grid grid-cols-2 gap-2">
            {subcategories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onFilterChange('subcategory', item as ProductSubcategory | 'Todas')}
                className={cn(
                  'h-10 border px-3 text-[10px] font-bold uppercase tracking-[0.15em] transition-all',
                  filters.subcategory === item
                    ? 'border-noir bg-noir text-ivory'
                    : 'border-noir/10 bg-white/50 text-noir/60 hover:border-noir/30 hover:bg-white',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Busca por nome</label>
          <div className="relative">
            <input
              className="h-12 w-full border border-noir/10 bg-white/50 px-4 text-[13px] text-noir outline-none transition focus:border-tobacco focus:bg-white placeholder:text-noir/25"
              value={filters.name}
              onChange={(event) => onFilterChange('name', event.target.value)}
              placeholder="Ex.: Blazer alfaiataria..."
            />
          </div>
        </div>

        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Faixa de preço</label>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-noir/30">R$</span>
              <input
                type="text"
                inputMode="decimal"
                pattern="[0-9]*[.,]?[0-9]*"
                className="h-11 w-full border border-noir/10 bg-white/50 pl-8 pr-3 text-xs outline-none transition focus:border-tobacco focus:bg-white"
                value={minPriceDraft}
                onChange={(event) => setMinPriceDraft(event.target.value)}
                onBlur={(event) => commitMinPrice(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    commitMinPrice(event.currentTarget.value);
                    event.currentTarget.blur();
                  }
                }}
                placeholder="Mín"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-noir/30">R$</span>
              <input
                type="text"
                inputMode="decimal"
                pattern="[0-9]*[.,]?[0-9]*"
                className="h-11 w-full border border-noir/10 bg-white/50 pl-8 pr-3 text-xs outline-none transition focus:border-tobacco focus:bg-white"
                value={maxPriceDraft}
                onChange={(event) => setMaxPriceDraft(event.target.value)}
                onBlur={(event) => commitMaxPrice(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    commitMaxPrice(event.currentTarget.value);
                    event.currentTarget.blur();
                  }
                }}
                placeholder="Máx"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Estoque</label>
          <div className="grid gap-2">
            {stockOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onFilterChange('stock', option.value)}
                className={cn(
                  'flex h-10 items-center justify-between border px-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all',
                  filters.stock === option.value
                    ? 'border-noir bg-noir text-ivory'
                    : 'border-noir/10 bg-white/50 text-noir/60 hover:border-noir/30 hover:bg-white',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-noir/50">Ordenação</label>
          <div className="grid gap-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onFilterChange('sort', option.value)}
                className={cn(
                  'flex h-10 items-center justify-between border px-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all',
                  filters.sort === option.value
                    ? 'border-noir bg-noir text-ivory'
                    : 'border-noir/10 bg-white/50 text-noir/60 hover:border-noir/30 hover:bg-white',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
