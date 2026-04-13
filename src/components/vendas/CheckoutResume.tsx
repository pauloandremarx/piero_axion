import { formatCurrency } from '@/utils/formatCurrency';
import type { CartItem } from '@/types/domain';
import FallbackImage from '@/components/globais/FallbackImage';

interface CheckoutResumeProps {
  items: CartItem[];
  subtotal: number;
}

const FREE_SHIPPING_THRESHOLD = 2000;

export default function CheckoutResume({ items, subtotal }: CheckoutResumeProps) {
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 90;
  const total = subtotal + shipping;

  return (
    <aside className="glass-panel sticky top-24 h-fit rounded-none border-noir/8 bg-white/84 p-4 tablet:p-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-tobacco">Resumo do Pedido</p>
      
      <div className="mt-5 space-y-4">
        {items.map((item: CartItem) => (
          <div key={`${item.productId}-${item.size}`} className="flex gap-3">
            <div className="h-20 w-16 shrink-0 overflow-hidden bg-white">
              <FallbackImage
                src={item.image}
                alt={item.name}
                fallbackLabel={`Piero Axiom ${item.name}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between py-0.5">
              <div>
                <h4 className="font-display text-[1.05rem] leading-tight">{item.name}</h4>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-noir/40">
                  Tam. {item.size} · Qtd. {item.quantity}
                </p>
              </div>
              <p className="text-[12px] font-bold text-noir/80">{formatCurrency(item.price * item.quantity)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-3 border-t border-noir/5 pt-5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-noir/40">
          <span>Subtotal</span>
          <span className="text-noir/80">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-noir/40">
          <span>Entrega Premium</span>
          <span className={shipping === 0 ? 'text-tobacco' : 'text-noir/80'}>
            {shipping === 0 ? 'Gratuita' : formatCurrency(shipping)}
          </span>
        </div>
        
        {shipping > 0 && (
          <div className="bg-sand/10 p-3 text-center">
            <p className="text-[9px] font-bold uppercase tracking-widest text-tobacco">
              Faltam {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} para frete grátis
            </p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-noir/5 pt-4">
          <span className="font-display text-[1.35rem] text-noir">Total Final</span>
          <span className="font-display text-[1.35rem] text-noir">{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="mt-5 bg-noir/5 p-3 text-center">
        <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-noir/40">
          Ambiente de Checkout Seguro Piero Axiom
        </p>
      </div>
    </aside>
  );
}
