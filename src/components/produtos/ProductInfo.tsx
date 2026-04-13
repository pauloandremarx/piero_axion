import { Heart, Share2, ShoppingBag, Truck, ShieldCheck, RotateCcw, Sparkles, Clock3, BadgeCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUIStore } from '@/stores/useUIStore';
import { useCartStore } from '@/stores/useCartStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { cn } from '@/utils/cn';
import type { Product } from '@/types/domain';

interface ProductInfoProps {
  product: Product;
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(product.sizes[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const userId = useAuthStore((state) => state.userId);
  const toggleFavorite = useUIStore((state) => state.toggleFavorite);
  const favorites = useUIStore((state) => state.favorites);
  const showToast = useUIStore((state) => state.showToast);
  const openQuickAuth = useUIStore((state) => state.openQuickAuth);
  const addItem = useCartStore((state) => state.addItem);
  const isFavorite = favorites.includes(product.id);
  const totalPrice = product.price * quantity;

  const handleAddToCart = async () => {
    setIsAdding(true);
    addItem(product, quantity, size);
    showToast({
      title: 'Peça adicionada',
      description: `${quantity} item(ns) de ${product.name} foram enviados ao carrinho.`,
      position: 'center',
    });
    window.setTimeout(() => setIsAdding(false), 700);
  };

  const handleBuyNow = async () => {
    setIsBuying(true);
    addItem(product, quantity, size);

    if (!userId) {
      openQuickAuth('/checkout');
      showToast({
        title: 'Cadastro rápido',
        description: 'Crie sua conta no modal e continue direto para o checkout.',
      });
      window.setTimeout(() => setIsBuying(false), 500);
      return;
    }

    navigate('/checkout');
    showToast({
      title: 'Compra acelerada',
      description: 'Você foi enviado diretamente para a finalização do pedido.',
    });
    window.setTimeout(() => setIsBuying(false), 500);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: product.name, url: window.location.href });
      return;
    }

    await navigator.clipboard.writeText(window.location.href);
    showToast({
      title: 'Link copiado',
      description: 'O link da peça foi copiado para compartilhamento rápido.',
    });
  };

  return (
    <div id="product-purchase-panel" className="min-w-0">
      <div className="relative min-w-0 bg-[#f5f5f5] px-4 py-4 tablet:px-5 tablet:py-5 desktop:flex desktop:min-h-screen desktop:items-start desktop:px-6 desktop:py-6">
      <div className="relative mx-auto w-full max-w-[520px] min-w-0">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-tobacco">
            Ref. {product.sku}
          </p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-noir/48">
          {product.gender} · {product.subcategory}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            className="flex h-9 w-9 items-center justify-center border border-noir/8 bg-white text-[#8c8c8c] transition hover:bg-white hover:text-[#6f6f6f]"
          >
            <Heart className={cn('h-4 w-4 text-[#8c8c8c]', isFavorite && 'fill-red-600 text-red-600')} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex h-9 w-9 items-center justify-center border border-noir/8 bg-white text-noir transition hover:bg-white"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 inline-flex items-center gap-2 border border-[#C6A15B]/30 bg-white px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-noir/70">
        <Sparkles className="h-3.5 w-3.5 text-[#C6A15B]" />
        Seleção em destaque
      </div>
      <h1 className="mt-3 max-w-full break-words font-display text-[clamp(1.65rem,3vw,2.9rem)] leading-[1.02] tracking-[-0.025em] text-noir">
        {product.name}
      </h1>
      <p className="mt-2 max-w-[44ch] text-[12px] leading-5 text-noir/72 tablet:text-[13px]">
        Presença visual refinada, acabamento elevado e leitura elegante da silhueta. Uma escolha pensada para sustentar o look com segurança e sofisticação.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <p className="text-[1.85rem] font-display text-noir tablet:text-[2.1rem]">{formatCurrency(product.price)}</p>
        <div className="pb-1 text-[11px] leading-4 text-noir/56 tablet:text-[12px]">
          <p className="font-semibold text-noir/72">Compra segura e envio protegido</p>
          <p>Disponibilidade sujeita ao giro da coleção.</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-2 text-[8px] font-bold uppercase tracking-[0.16em] text-noir/50">Tamanho</p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((item: string) => (
              <button
                key={item}
                type="button"
                onClick={() => setSize(item)}
                className={cn(
                  'min-w-[44px] h-9 border px-3 text-[9px] font-bold uppercase tracking-[0.1em] transition-all',
                  item === size 
                    ? 'border-noir bg-noir text-ivory' 
                    : 'border-noir/10 bg-white/50 text-noir/60 hover:border-noir/30 hover:bg-white'
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[8px] font-bold uppercase tracking-[0.16em] text-noir/50">Quantidade</p>
          <div className="flex h-9 w-[118px] items-center justify-between border border-noir/10 bg-white px-3">
            <button 
              type="button" 
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              className="text-sm text-noir/40 hover:text-noir"
            >
              -
            </button>
            <span className="text-[13px] font-bold">{quantity}</span>
            <button 
              type="button" 
              onClick={() => setQuantity((prev) => prev + 1)}
              className="text-sm text-noir/40 hover:text-noir"
            >
              +
            </button>
          </div>
        </div>

        <div className="border border-[#C6A15B]/30 bg-[#fffaf2] p-3">
          <div className="flex items-start gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C6A15B]/14 text-[#A17D3F]">
              <Clock3 className="h-3 w-3" />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-noir">Disponibilidade</p>
              <p className="mt-1 text-[11px] leading-4 text-noir/62">
                Modelos de maior procura podem perder disponibilidade nas grades mais buscadas ao longo do dia.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-2 pt-1">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className="group relative flex h-11 items-center justify-center gap-2 overflow-hidden bg-noir text-[9px] font-bold uppercase tracking-[0.18em] text-ivory transition-all hover:bg-noir/90"
          >
            <ShoppingBag className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-1" />
            {isAdding ? 'Adicionando...' : 'Adicionar ao carrinho'}
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isBuying}
            className="flex h-11 items-center justify-center border border-noir bg-white text-[9px] font-bold uppercase tracking-[0.18em] text-noir transition-all hover:bg-noir hover:text-ivory"
          >
            {isBuying ? 'Processando...' : 'Comprar agora'}
          </button>
        </div>

        <div className="grid gap-2 tablet:grid-cols-2">
          <div className="border border-noir/10 bg-white/65 p-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-noir/45">Resumo</p>
            <p className="mt-1 text-[11px] text-noir/68">
              {quantity} unidade(s) · tamanho {size} · total {formatCurrency(totalPrice)}
            </p>
          </div>
          <div className="border border-noir/10 bg-white/65 p-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-noir/45">Envio</p>
            <p className="mt-1 text-[11px] text-noir/68">
              Finalização protegida e envio segurado.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-noir/5 pt-4">
        <div className="flex items-center gap-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sand/20 text-tobacco">
            <Truck className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em]">Entrega Premium</p>
            <p className="text-[11px] text-noir/50">Envio segurado para todo o Brasil.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sand/20 text-tobacco">
            <RotateCcw className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em]">Devolução Facilitada</p>
            <p className="text-[11px] text-noir/50">Até 7 dias para trocas ou devoluções sem custo.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sand/20 text-tobacco">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em]">Autenticidade Garantida</p>
            <p className="text-[11px] text-noir/50">Peça verificada pela nossa curadoria de luxo.</p>
          </div>
        </div>
      </div>

      <div className="mt-4 border border-noir/10 bg-white p-3">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-3 w-3 text-[#C6A15B]" />
          <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-tobacco">Detalhes da Peça</p>
        </div>
        <ul className="mt-3 space-y-1.5">
          {product.details.slice(0, 5).map((detail: string) => (
            <li key={detail} className="flex items-start gap-2 text-[11px] text-noir/70">
              <span className="mt-1.5 h-1 w-1 shrink-0 bg-tobacco" />
              {detail}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 border border-noir/10 bg-white px-3 py-3 text-noir">
        <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-tobacco">Curadoria e compra segura</p>
        <p className="mt-1.5 text-[11px] leading-5 text-noir/66">
          Seleção conduzida com foco em presença visual, acabamento e leitura sofisticada da peça. Finalização protegida,
          envio segurado e suporte para uma compra sem ruído.
        </p>
      </div>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-50 p-4 tablet:hidden">
        <div className="flex items-center gap-4 rounded-3xl border border-white/20 bg-noir/90 p-4 text-ivory shadow-2xl backdrop-blur-xl">
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-sand/60">Total</p>
            <p className="text-lg font-bold">{formatCurrency(product.price)}</p>
          </div>
          <button
            type="button"
            onClick={handleBuyNow}
            className="h-12 rounded-2xl bg-ivory px-6 text-[11px] font-bold uppercase tracking-widest text-noir transition-transform active:scale-95"
          >
            Comprar Agora
          </button>
        </div>
      </div>
      </div>
    </div>
    </div>
  );
}
