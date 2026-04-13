import Container from '@/components/globais/Container';
import ProductGrid from '@/components/produtos/ProductGrid';
import EmptyState from '@/components/produtos/EmptyState';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useUIStore } from '@/stores/useUIStore';

export default function FavoritosPage() {
  const products = useCatalogStore((state) => state.products);
  const favorites = useUIStore((state) => state.favorites);
  const list = products.filter((product) => favorites.includes(product.id));

  return (
    <section className="section-space">
      <Container>
        <div className="mb-8 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-luxe text-tobacco">Favoritos</span>
          <h1 className="mt-4 font-display text-5xl leading-none">Peças salvas para retorno imediato.</h1>
        </div>
        {list.length ? (
          <ProductGrid products={list} />
        ) : (
          <EmptyState
            title="Sua seleção ainda está vazia."
            description="Use o botão de curtir nos cards para construir sua lista privada de desejos."
          />
        )}
      </Container>
    </section>
  );
}
