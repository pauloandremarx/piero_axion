import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Product } from '@/types/domain';
import type { CartStore } from '@/types/stores';

const subtotal = (items: CartItem[]): number =>
  items.reduce((acc, item) => acc + item.price * item.quantity, 0);

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (product: Product, quantity = 1, size = product.sizes?.[0] || 'Único') => {
        const items = [...get().items];
        const existing = items.find((item) => item.productId === product.id && item.size === size);

        if (existing) {
          existing.quantity += quantity;
        } else {
          items.push({
            productId: product.id,
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            price: product.price,
            image: product.imageUrl,
            size,
            quantity,
          });
        }

        set({ items });
      },
      removeItem: (productId: string, size: string) =>
        set((state) => ({
          items: state.items.filter((item) => !(item.productId === productId && item.size === size)),
        })),
      updateQuantity: (productId: string, size: string, quantity: number) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.productId === productId && item.size === size
                ? { ...item, quantity: Math.max(1, quantity) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        })),
      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      getSubtotal: () => subtotal(get().items),
    }),
    {
      name: 'piero-axiom-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
