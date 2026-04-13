import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import FallbackImage from '@/components/globais/FallbackImage';
import { useUIStore } from '@/stores/useUIStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { getProductBadges } from '@/utils/productHelpers';
import HighlightText from '@/components/globais/HighlightText';
import type { Product } from '@/types/domain';
import type { ProductCardTone, ProductCardVariant } from '@/types/ui';

interface ProductCardProps {
  product: Product;
  highlight?: string;
  variant?: ProductCardVariant;
  loading?: boolean;
  tone?: ProductCardTone;
}

export default function ProductCard({
  product,
  highlight = '',
  variant = 'default',
  loading = false,
  tone = 'light',
}: ProductCardProps) {
  const favorites = useUIStore((state) => state.favorites);
  const toggleFavorite = useUIStore((state) => state.toggleFavorite);
  const badges = getProductBadges(product);
  const isFavorite = favorites.includes(product.id);
  const contentPadding = variant === 'compact' ? 'p-4' : 'p-5';
  const textPrimaryClass = tone === 'dark' ? 'text-ivory' : 'text-noir';
  const textSecondaryClass = tone === 'dark' ? 'text-white/62' : 'text-noir/45';
  const priceClass = tone === 'dark' ? 'text-sand' : 'text-[#b7b0a8]';

  if (loading) {
    return <div className="overflow-hidden bg-transparent"><div className="aspect-[4/5] animate-pulse bg-[#e9e2d9]" /></div>;
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden bg-transparent shadow-none">
      <div className="relative overflow-hidden">
        <Link to={`/produto/${product.slug}`} className="block">
          <FallbackImage
            src={product.images[0]}
            alt={product.name}
            fallbackLabel={`Piero Axiom ${product.gender} ${product.subcategory} ${product.name}`}
            className="aspect-[4/5] w-full object-cover"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          className="absolute bottom-4 right-4 z-10 flex h-8 w-8 items-center justify-center bg-transparent text-[#c6c6c6] transition hover:text-[#9f9f9f]"
          aria-label="Favoritar peça"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-600 text-red-600' : 'text-[#c6c6c6]'}`} />
        </button>
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {badges.map((badge) => (
            <span
              key={badge}
              className="border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
      <div className={`flex flex-1 flex-col justify-between space-y-2 bg-transparent ${contentPadding}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`font-display text-2xl ${textPrimaryClass}`}>
              <HighlightText text={product.name} query={highlight} />
            </p>
            <p className={`mt-1 text-[11px] uppercase tracking-[0.2em] ${textSecondaryClass}`}>
              {product.gender} · {product.subcategory}
            </p>
          </div>
          <p className={`text-sm font-semibold ${priceClass}`}>{formatCurrency(product.price)}</p>
        </div>
      </div>
    </article>
  );
}
