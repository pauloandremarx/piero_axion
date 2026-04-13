import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AdminPagination from '@/components/admin/AdminPagination';
import Container from '@/components/globais/Container';
import SectionHeading from '@/components/globais/SectionHeading';
import SectionHeadingSkeleton from '@/components/globais/SectionHeadingSkeleton';
import Breadcrumbs from '@/components/globais/Breadcrumbs';
import FiltersPanel, { type StorefrontFilters } from '@/components/produtos/FiltersPanel';
import ProductGrid from '@/components/produtos/ProductGrid';
import ProductGridSkeleton from '@/components/produtos/ProductGridSkeleton';
import EmptyState from '@/components/produtos/EmptyState';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { initialFilters, useCatalogStore } from '@/stores/useCatalogStore';
import { catalogService } from '@/services/catalogService';
import type { CatalogFilters, ProductGender, ProductSubcategory } from '@/types/domain';
import { cn } from '@/utils/cn';

const validGenders: Array<CatalogFilters['gender']> = ['Todos', 'Homem', 'Mulher'];
const validSorts: Array<CatalogFilters['sort']> = ['featured', 'price-asc', 'price-desc', 'name'];
const initialStorefrontFilters: StorefrontFilters = {
  ...initialFilters,
  stock: 'all',
};

export default function ProdutosPage() {
  const [params, setParams] = useSearchParams();
  const categories = useCatalogStore((state) => state.categories);
  const isHydrating = useCatalogStore((state) => state.isHydrating);
  const [filters, setFilters] = useState<StorefrontFilters>(initialStorefrontFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const lastInternalParamsKeyRef = useRef<string | null>(null);
  const pageSize = 8;
  const paramsKey = params.toString();
  const debouncedSearch = useDebouncedValue(filters.name, 300);

  const parseFiltersFromParams = (searchParams: URLSearchParams) => {
    const subcategory = searchParams.get('subcategoria');
    const genero = searchParams.get('genero');
    const ordem = searchParams.get('ordem');
    const validSubcategories = new Set(categories.flatMap((category) => category.subcategories));

    return {
      subcategory:
        subcategory && validSubcategories.has(subcategory as ProductSubcategory)
          ? (subcategory as ProductSubcategory)
          : initialStorefrontFilters.subcategory,
      gender:
        genero && validGenders.includes(genero as CatalogFilters['gender'])
          ? (genero as ProductGender)
          : initialStorefrontFilters.gender,
      sort:
        ordem && validSorts.includes(ordem as CatalogFilters['sort'])
          ? (ordem as CatalogFilters['sort'])
          : initialStorefrontFilters.sort,
      stock: initialStorefrontFilters.stock,
      priceRange: initialStorefrontFilters.priceRange,
      name: '',
    };
  };

  const buildParamsFromFilters = (nextFilters: StorefrontFilters) => {
    const next = new URLSearchParams();

    if (nextFilters.subcategory !== initialStorefrontFilters.subcategory) {
      next.set('subcategoria', nextFilters.subcategory);
    }

    if (nextFilters.gender !== initialStorefrontFilters.gender) {
      next.set('genero', nextFilters.gender);
    }

    if (nextFilters.sort !== initialStorefrontFilters.sort) {
      next.set('ordem', nextFilters.sort);
    }

    return next;
  };

  const updateCatalogUrl = (nextFilters: StorefrontFilters) => {
    const nextParams = buildParamsFromFilters(nextFilters);
    const nextKey = nextParams.toString();

    lastInternalParamsKeyRef.current = nextKey;

    if (nextKey !== paramsKey) {
      setParams(nextParams, { replace: true });
    }
  };

  const handleFilterChange = <K extends keyof StorefrontFilters>(key: K, value: StorefrontFilters[K]) => {
    setFilters((current) => {
      const nextFilters = { ...current, [key]: value };
      updateCatalogUrl(nextFilters);
      return nextFilters;
    });
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters(initialStorefrontFilters);
    setCurrentPage(1);
    updateCatalogUrl(initialStorefrontFilters);
  };

  useEffect(() => {
    if (lastInternalParamsKeyRef.current === paramsKey) {
      lastInternalParamsKeyRef.current = null;
      return;
    }

    const nextFilters = parseFiltersFromParams(params);
    setFilters((current) => ({
      ...current,
      gender: nextFilters.gender,
      subcategory: nextFilters.subcategory,
      sort: nextFilters.sort,
    }));
    setCurrentPage(1);
  }, [categories, params, paramsKey]);

  const {
    data,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: [
      'storefront-products-page',
      currentPage,
      pageSize,
      debouncedSearch,
      filters.gender,
      filters.subcategory,
      filters.stock,
      filters.priceRange[0],
      filters.priceRange[1],
      filters.sort,
    ],
    queryFn: () =>
      catalogService.listStorefrontProductsPage({
        page: currentPage,
        pageSize,
        search: debouncedSearch,
        gender: filters.gender,
        subcategory: filters.subcategory,
        stock: filters.stock,
        minPrice: filters.priceRange[0] === initialStorefrontFilters.priceRange[0] ? null : filters.priceRange[0],
        maxPrice: filters.priceRange[1] === initialStorefrontFilters.priceRange[1] ? null : filters.priceRange[1],
        sort: filters.sort,
      }),
    placeholderData: (previousData) => previousData,
  });

  const products = data?.items ?? [];
  const totalProducts = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize));

  const activeFilters = useMemo(() => {
    const items: string[] = [];

    if (filters.gender !== initialStorefrontFilters.gender) {
      items.push(filters.gender);
    }
    if (filters.subcategory !== initialStorefrontFilters.subcategory) {
      items.push(filters.subcategory);
    }
    if (filters.stock !== initialStorefrontFilters.stock) {
      items.push(filters.stock === 'in_stock' ? 'Com estoque' : 'Sem estoque');
    }
    if (filters.priceRange[0] !== initialStorefrontFilters.priceRange[0]) {
      items.push(`Min R$ ${filters.priceRange[0]}`);
    }
    if (filters.priceRange[1] !== initialStorefrontFilters.priceRange[1]) {
      items.push(`Max R$ ${filters.priceRange[1]}`);
    }
    if (filters.name.trim()) {
      items.push(`Busca: ${filters.name.trim()}`);
    }

    return items;
  }, [filters]);

  return (
    <section className="section-space">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Coleção' }]} />
      <Container>
        {isHydrating ? (
          <SectionHeadingSkeleton />
        ) : (
          <SectionHeading
            eyebrow="Coleção completa"
            title="Listagem refinada com filtros editoriais."
            description="Explore por perfil, subcategoria, nome ou faixa de preço em uma experiência de catálogo limpa e precisa."
          />
        )}
        <div className="grid items-start gap-6 desktop:grid-cols-[320px_1fr]">
          <FiltersPanel
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
          />
          {isHydrating || isLoading ? (
            <ProductGridSkeleton />
          ) : products.length ? (
            <div className="relative z-0 min-w-0 overflow-hidden">
              {activeFilters.length ? (
                <div className="mb-4 flex flex-wrap gap-2">
                  {activeFilters.map((label) => (
                    <span
                      key={label}
                      className="inline-flex h-9 items-center border border-noir/10 bg-white px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-noir/60"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="mb-6 flex items-center justify-between border border-noir/10 bg-white/70 px-5 py-4 text-sm text-noir/60">
                <span>{totalProducts} peça(s) encontradas</span>
                <span>
                  Página {currentPage} de {totalPages}
                </span>
              </div>
              <div className={cn(isFetching && 'opacity-60 transition-opacity')}>
                <ProductGrid products={products} />
              </div>
              <div className="mt-8">
                <AdminPagination
                  currentPage={currentPage}
                  pageSize={pageSize}
                  totalItems={totalProducts}
                  onPageChange={setCurrentPage}
                />
              </div>
            </div>
          ) : (
            <EmptyState
              title="Nenhum produto encontrado."
              description="Ajuste os filtros para reencontrar a curadoria certa para o seu perfil."
            />
          )}
        </div>
      </Container>
    </section>
  );
}
