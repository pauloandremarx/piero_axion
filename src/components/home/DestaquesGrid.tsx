import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProductCarousel from '@/components/home/ProductCarousel';
import { useCatalogStore } from '@/stores/useCatalogStore';
import type { Product, ProductGender } from '@/types/domain';
import DestaquesGridSkeleton from './DestaquesGridSkeleton';

const publicBaseUrl = import.meta.env.BASE_URL;

const blocks: Array<{
  title: string;
  gender: ProductGender;
  description: string;
  image: string;
  to: string;
}> = [
  {
    title: 'Homem',
    gender: 'Homem',
    description: 'Linhas firmes. Presença contida.',
    image: `${publicBaseUrl}img/homem-banner-1.png`,
    to: '/categoria/homem',
  },
  {
    title: 'Mulher',
    gender: 'Mulher',
    description: 'Movimento leve. Presenca precisa.',
    image: `${publicBaseUrl}img/mulher-banner-1.png`,
    to: '/categoria/mulher',
  },
];

export default function DestaquesGrid() {
  const products = useCatalogStore((state) => state.products);
  const isHydrating = useCatalogStore((state) => state.isHydrating);

  if (isHydrating) {
    return <DestaquesGridSkeleton />;
  }

  return (
    <section className="section-space space-y-14">
      {blocks.map((block) => {
        const genderProducts = products
          .filter((product: Product) => product.gender === block.gender)
          .slice(0, 8);

        return (
          <div key={block.title} className="space-y-5">
            <Link to={block.to} className="feature-stage feature-stage-desktop group relative block w-full overflow-hidden bg-noir">
              <img
                src={block.image}
                alt={block.title}
                className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,10,8,0.16)_0%,rgba(18,10,8,0.18)_40%,rgba(18,10,8,0.62)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 px-[1em] pb-8 tablet:pb-10">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-3xl text-ivory"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-sand">
                    Piero Axiom
                  </span>
                  <h3 className="mt-3 font-display text-4xl tablet:text-5xl desktop:text-6xl">{block.title}</h3>
                  <p className="mt-2 max-w-md text-[13px] leading-6 text-white/68 tablet:text-sm">
                    {block.description}
                  </p>
                </motion.div>
              </div>
            </Link>

            <ProductCarousel products={genderProducts} />
          </div>
        );
      })}
    </section>
  );
}
