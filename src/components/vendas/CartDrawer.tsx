import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { useUIStore } from '@/stores/useUIStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from 'framer-motion';
import FallbackImage from '@/components/globais/FallbackImage';

const FREE_SHIPPING_THRESHOLD = 2000;

export default function CartDrawer() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const subtotal = useCartStore((state) => state.getSubtotal());
  const userId = useAuthStore((state) => state.userId);
  const openQuickAuth = useUIStore((state) => state.openQuickAuth);

  const freeShippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const remainingForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

  const handleCheckout = () => {
    closeCart();

    if (!userId) {
      openQuickAuth('/checkout');
      return;
    }

    navigate('/checkout');
  };

  return (
    <div className={cn('fixed inset-0 z-[60] transition-all duration-500', isOpen ? 'visible' : 'invisible')}>
      <div
        onClick={closeCart}
        className={cn('absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-500', isOpen ? 'opacity-100' : 'opacity-0')}
      />
      <aside
        className={cn(
          'absolute right-0 top-0 flex h-full w-full max-w-lg flex-col bg-ivory shadow-[0_0_80px_rgba(0,0,0,0.15)] transition-transform duration-500 ease-[cubic-bezier(0.32,0,0.67,0)]',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between border-b border-noir/5 p-6 tablet:p-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-tobacco">Experiência de Compra</p>
            <h3 className="mt-2 font-display text-4xl">Carrinho</h3>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-noir/10 transition-colors hover:bg-noir hover:text-ivory"
          >
            <X className="h-5 w-5 transition-transform group-hover:rotate-90" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 tablet:px-8">
          {items.length > 0 && (
            <div className="mb-10 rounded-2xl bg-sand/10 p-5">
              <div className="flex items-center gap-3 text-tobacco">
                <Truck className="h-5 w-5" />
                <p className="text-[11px] font-bold uppercase tracking-widest">
                  {freeShippingProgress >= 100 
                    ? 'Você ganhou Frete Grátis!' 
                    : `Faltam ${formatCurrency(remainingForFreeShipping)} para Frete Grátis`}
                </p>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-noir/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${freeShippingProgress}%` }}
                  className="h-full bg-tobacco"
                />
              </div>
            </div>
          )}

          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {items.length ? (
                items.map((item) => (
                  <motion.div
                    key={`${item.productId}-${item.size}`}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="group relative flex gap-5 border-b border-noir/5 pb-6"
                  >
                    <div className="h-32 w-28 shrink-0 overflow-hidden bg-white">
                      <FallbackImage
                        src={item.image}
                        alt={item.name}
                        fallbackLabel={`Piero Axiom ${item.name}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between py-1">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="font-display text-2xl leading-tight">{item.name}</h4>
                          <button 
                            type="button" 
                            onClick={() => removeItem(item.productId, item.size)} 
                            className="text-noir/30 transition-colors hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-noir/40">
                          Tamanho: {item.size}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 rounded-full border border-noir/10 bg-white/50 px-3 py-1.5">
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                            className="text-noir/40 hover:text-noir"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold">{item.quantity}</span>
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                            className="text-noir/40 hover:text-noir"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-bold">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-noir/5 text-noir/20">
                    <ShoppingBag className="h-10 w-10" />
                  </div>
                  <h4 className="mt-6 font-display text-3xl">Vazio e Silencioso</h4>
                  <p className="mt-3 text-sm text-noir/50">Explore a curadoria para encontrar peças que expressem sua essência.</p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-8 text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco underline underline-offset-8"
                  >
                    Começar a Explorar
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {items.length > 0 && (
          <div className="border-t border-noir/5 bg-white/50 p-6 backdrop-blur-md tablet:p-8">
            <div className="space-y-3 pb-8">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-noir/40">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-noir/40">
                <span>Entrega</span>
                <span className="text-tobacco">{freeShippingProgress >= 100 ? 'Grátis' : 'Calculado no checkout'}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-display text-2xl">Total Estimado</span>
                <span className="font-display text-2xl">{formatCurrency(subtotal)}</span>
              </div>
            </div>

            <div className="grid gap-4">
              <button
                type="button"
                onClick={handleCheckout}
                className="group flex h-16 items-center justify-center gap-3 bg-noir text-[11px] font-bold uppercase tracking-[0.3em] text-ivory transition-all hover:bg-noir/90"
              >
                Finalizar Compra
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={closeCart}
                className="h-14 text-[10px] font-bold uppercase tracking-[0.2em] text-noir/40 transition-colors hover:text-noir"
              >
                Continuar Comprando
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
