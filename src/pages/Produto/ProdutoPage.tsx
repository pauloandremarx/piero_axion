import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '@/components/globais/Breadcrumbs';
import BackButton from '@/components/globais/BackButton';
import Container from '@/components/globais/Container';
import SectionHeadingSkeleton from '@/components/globais/SectionHeadingSkeleton';
import ProductGallery from '@/components/produtos/ProductGallery';
import ProductInfo from '@/components/produtos/ProductInfo';
import ProductGrid from '@/components/produtos/ProductGrid';
import EmptyState from '@/components/produtos/EmptyState';
import ProductPageSkeleton from '@/components/produtos/ProductPageSkeleton';
import { useProduct } from '@/hooks/useProduct';
import { formatCurrency } from '@/utils/formatCurrency';

export default function ProdutoPage() {
  const { slug } = useParams();
  const { product, relatedProducts, isHydrating } = useProduct(slug);
  const [parallaxOffset, setParallaxOffset] = useState(0);
  const featuredCompanion = relatedProducts.find((item) => item.id !== product?.id) ?? null;

  useEffect(() => {
    function handleScroll() {
      setParallaxOffset(window.scrollY * 0.12);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  if (isHydrating) {
    return (
      <section className="section-space">
        <Container>
          <SectionHeadingSkeleton />
          <ProductPageSkeleton />
        </Container>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="section-space">
        <Container>
          <EmptyState
            title="Peça não localizada."
            description="A referência procurada não está mais disponível ou foi movida para outra coleção."
            to="/produtos"
          />
        </Container>
      </section>
    );
  }

  return (
    <section className="relative bg-[#f5f5f5] pb-20">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_20%_20%,_rgba(198,161,91,0.18),_transparent_42%),radial-gradient(circle_at_80%_0%,_rgba(0,0,0,0.12),_transparent_38%)]"
        style={{ transform: `translateY(${parallaxOffset}px)` }}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: product.category, to: `/categoria/${product.gender.toLowerCase()}` },
          { label: product.subcategory, to: `/produtos?subcategoria=${encodeURIComponent(product.subcategory)}` },
          { label: product.name },
        ]}
      />
      <div className="relative z-10 pt-4">
        <div className="mb-6 px-4 tablet:px-6 desktop:px-8">
          <BackButton fallback="/produtos" />
        </div>
        <div className="grid gap-0 desktop:grid-cols-[1.18fr_0.82fr] desktop:items-start">
          <div className="relative min-w-0 bg-[#efefef] px-0 py-0">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(255,255,255,0.55),transparent)]"
              style={{ transform: `translateY(${parallaxOffset * -0.45}px)` }}
            />
            <div className="grid gap-6 p-0">
              <div className="grid gap-6 px-0 tablet:px-0">
                <ProductGallery
                  images={product.images}
                  name={product.name}
                  priorityLabel="Seleção com alta intenção de compra"
                />
              </div>
            </div>
          </div>
          <div className="min-w-0 desktop:sticky desktop:top-0 desktop:self-start">
            <ProductInfo product={product} />
          </div>
        </div>

        {featuredCompanion ? (
          <div className="mt-10 px-4 tablet:px-6 desktop:px-8">
            <div className="border border-noir/8 bg-[#ece9e2] p-3 tablet:p-4">
              <div className="grid items-center gap-4 tablet:grid-cols-[148px_1fr_auto] tablet:gap-5">
                <Link to={`/produto/${featuredCompanion.slug}`} className="block overflow-hidden bg-[#e5e0d8]">
                  <img
                    src={featuredCompanion.images[0] ?? featuredCompanion.imageUrl}
                    alt={featuredCompanion.name}
                    className="aspect-[4/5] w-full object-cover object-center transition duration-500 hover:scale-[1.03]"
                  />
                </Link>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-tobacco">Seleção complementar</p>
                  <h2 className="mt-2 truncate font-display text-[1.35rem] leading-tight text-noir tablet:text-[1.55rem]">
                    {featuredCompanion.name}
                  </h2>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-noir/48">
                    {featuredCompanion.category} · {featuredCompanion.subcategory}
                  </p>
                  <p className="mt-2 max-w-[52ch] text-[12px] leading-5 text-noir/64">
                    Continuidade de coleção com a mesma direção estética, pensada para ampliar a composição sem pesar a página.
                  </p>
                </div>
                <div className="flex flex-col gap-3 tablet:items-end">
                  <p className="font-display text-[1.35rem] text-noir">
                    {formatCurrency(featuredCompanion.price)}
                  </p>
                  <Link
                    to={`/produto/${featuredCompanion.slug}`}
                    className="inline-flex h-10 items-center justify-center border border-noir bg-white px-5 text-[9px] font-bold uppercase tracking-[0.2em] text-noir transition hover:bg-noir hover:text-ivory"
                  >
                    Ver peça
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div id="related-products" className="mt-14 px-4 tablet:px-6 desktop:px-8">
          {relatedProducts.length ? (
            <div>
              <div className="mb-8 flex flex-col gap-3 tablet:flex-row tablet:items-end tablet:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-tobacco">Continuidade de compra</p>
                  <h2 className="mt-3 font-display text-4xl tablet:text-5xl">Peças relacionadas</h2>
                </div>
                <p className="max-w-xl text-sm leading-7 text-noir/58">
                  Seleção complementar dentro da mesma linha estética.
                </p>
              </div>
              <ProductGrid products={relatedProducts} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
