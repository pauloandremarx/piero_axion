import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '@/components/globais/Breadcrumbs';
import Container from '@/components/globais/Container';
import SectionHeadingSkeleton from '@/components/globais/SectionHeadingSkeleton';
import ProductGrid from '@/components/produtos/ProductGrid';
import ProductGridSkeleton from '@/components/produtos/ProductGridSkeleton';
import EmptyState from '@/components/produtos/EmptyState';
import { useSearchResults } from '@/hooks/useSearchResults';

export default function BuscaPage() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const { products, isHydrating } = useSearchResults(query);

  return (
    <section className="section-space">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Busca' }, { label: query || 'Todos os resultados' }]} />
      <Container>
        {isHydrating ? (
          <SectionHeadingSkeleton />
        ) : (
          <div className="mb-8 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-luxe text-tobacco">Busca</span>
            <h1 className="mt-4 font-display text-5xl leading-none">Resultados para “{query || 'todos os produtos'}”.</h1>
          </div>
        )}
        {isHydrating ? (
          <ProductGridSkeleton count={4} />
        ) : products.length ? (
          <ProductGrid products={products} highlight={query} />
        ) : (
          <EmptyState
            title="Nenhum resultado relevante."
            description="Refine o nome buscado para encontrar a peça desejada com mais precisão."
          />
        )}
      </Container>
    </section>
  );
}
