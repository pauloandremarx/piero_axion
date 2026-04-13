import { Link } from 'react-router-dom';
import HeroVideo from '@/components/home/HeroVideo';
import DestaquesGrid from '@/components/home/DestaquesGrid';
import ExclusiveShowcaseSkeleton from '@/components/home/ExclusiveShowcaseSkeleton';
import Container from '@/components/globais/Container';
import FallbackImage from '@/components/globais/FallbackImage';
import SectionHeading from '@/components/globais/SectionHeading';
import SectionHeadingSkeleton from '@/components/globais/SectionHeadingSkeleton';
import ProductGrid from '@/components/produtos/ProductGrid';
import ProductGridSkeleton from '@/components/produtos/ProductGridSkeleton';
import { useCatalogStore } from '@/stores/useCatalogStore';

export default function HomePage() {
  const products = useCatalogStore((state) => state.products);
  const isHydrating = useCatalogStore((state) => state.isHydrating);
  const highlights = products.filter((product) => product.featured).slice(0, 4);
  const novelties = products.filter((product) => product.isNew).slice(0, 4);
  const exclusives = products.filter((product) => product.exclusive).slice(0, 4);

  return (
    <>
      <HeroVideo />
      <section className="section-space">
        <Container>
          {isHydrating ? (
            <>
              <SectionHeadingSkeleton />
              <ProductGridSkeleton count={4} />
            </>
          ) : (
            <>
              <SectionHeading
                eyebrow="Agora"
                title="Peças que permanecem."
              />
              <ProductGrid products={highlights} />
            </>
          )}
        </Container>
      </section>

      <DestaquesGrid />

      <section className="section-space bg-noir text-ivory">
        <Container>
          {isHydrating ? (
            <>
              <SectionHeadingSkeleton />
              <ProductGridSkeleton count={4} />
            </>
          ) : (
            <>
              <div className="mb-8 flex flex-col gap-4 tablet:mb-10 tablet:flex-row tablet:items-end tablet:justify-between">
                <div className="max-w-2xl">
                  <span className="mb-3 block text-[11px] font-bold uppercase tracking-luxe text-sand">
                    Novidades
                  </span>
                  <h2 className="font-display text-3xl leading-none text-ivory tablet:text-4xl">
                    Recém-chegadas.
                  </h2>
                </div>
                <Link
                  to="/produtos"
                  className="inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.24em] text-sand transition hover:text-ivory"
                >
                  Ver todos
                </Link>
              </div>
              <ProductGrid products={novelties} tone="dark" />
            </>
          )}
        </Container>
      </section>

      <section className="section-space">
        <Container>
          {isHydrating ? (
            <SectionHeadingSkeleton />
          ) : (
            <div className="text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-tobacco">
                Edicao limitada
              </span>
              <h2 className="mt-4 font-display text-4xl leading-none tablet:text-5xl">
                Poucas unidades.
              </h2>
            </div>
          )}
        </Container>

        {isHydrating ? (
          <ExclusiveShowcaseSkeleton />
        ) : (
          <div className="mt-10 grid gap-4 px-[1em] desktop:grid-cols-2">
            {exclusives.slice(0, 2).map((product) => (
              <div key={product.id}>
                <Link to={`/produto/${product.slug}`} className="block">
                  <FallbackImage
                    src={product.images[0]}
                    alt={product.name}
                    fallbackLabel={`Piero Axiom ${product.gender} ${product.subcategory} ${product.name}`}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </Link>
                <div className="space-y-2 bg-transparent px-4 py-4 tablet:px-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-[1.35rem] leading-tight">{product.name}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-noir/45">
                        {product.gender} · {product.subcategory}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#b7b0a8]">{product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
