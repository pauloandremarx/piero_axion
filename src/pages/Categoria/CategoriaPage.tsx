import { useParams } from 'react-router-dom';
import Container from '@/components/globais/Container';
import SectionHeading from '@/components/globais/SectionHeading';
import SectionHeadingSkeleton from '@/components/globais/SectionHeadingSkeleton';
import Breadcrumbs from '@/components/globais/Breadcrumbs';
import ProductGrid from '@/components/produtos/ProductGrid';
import ProductGridSkeleton from '@/components/produtos/ProductGridSkeleton';
import EmptyState from '@/components/produtos/EmptyState';
import { useCatalogStore } from '@/stores/useCatalogStore';

export default function CategoriaPage() {
  const { slug } = useParams();
  const products = useCatalogStore((state) => state.products);
  const isHydrating = useCatalogStore((state) => state.isHydrating);
  const label = slug === 'homem' ? 'Homem' : 'Mulher';
  const filtered = products.filter((product) => product.gender === label);

  return (
    <section className="section-space">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label }, { label: 'Categoria' }]} />
      <Container>
        {isHydrating ? (
          <SectionHeadingSkeleton />
        ) : (
          <SectionHeading
            eyebrow={label}
            title={`Universo ${label.toLowerCase()} com presença precisa.`}
            description="Uma seleção com cortes limpos, superfícies refinadas e apelo aspiracional para uma estética de alto padrão."
          />
        )}
        {isHydrating ? (
          <ProductGridSkeleton />
        ) : filtered.length ? (
          <ProductGrid products={filtered} />
        ) : (
          <EmptyState
            title="Nenhuma peça disponível."
            description="Esta categoria será alimentada conforme a curadoria ampliar o acervo."
          />
        )}
      </Container>
    </section>
  );
}
