import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ToastMessage } from '@/types/domain';
import type { UIStore } from '@/types/stores';

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      mobileMenuOpen: false,
      searchOpen: false,
      quickAuthOpen: false,
      quickAuthRedirectTo: '/checkout',
      quickPasswordNoticeOpen: false,
      cookiesAccepted: false,
      toast: null,
      hydrated: false,
      toggleFavorite: (productId: string) => {
        const favorites = get().favorites;
        const next = favorites.includes(productId)
          ? favorites.filter((id) => id !== productId)
          : [...favorites, productId];
        set({ favorites: next });
      },
      setMobileMenuOpen: (mobileMenuOpen: boolean) => set({ mobileMenuOpen }),
      setSearchOpen: (searchOpen: boolean) => set({ searchOpen }),
      openQuickAuth: (redirectTo = '/checkout') =>
        set({ quickAuthOpen: true, quickAuthRedirectTo: redirectTo }),
      closeQuickAuth: () => set({ quickAuthOpen: false }),
      openQuickPasswordNotice: () => set({ quickPasswordNoticeOpen: true }),
      closeQuickPasswordNotice: () => set({ quickPasswordNoticeOpen: false }),
      acceptCookies: () => set({ cookiesAccepted: true }),
      showToast: (toast: ToastMessage) => set({ toast }),
      clearToast: () => set({ toast: null }),
      setHydrated: (hydrated: boolean) => set({ hydrated }),
    }),
    {
      name: 'piero-axiom-ui',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
      partialize: (state) => ({
        favorites: state.favorites,
        cookiesAccepted: state.cookiesAccepted,
      }),
    },
  ),
);
