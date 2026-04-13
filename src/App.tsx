import { useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import AppRoutes from '@/routes/AppRoutes';
import CartDrawer from '@/components/vendas/CartDrawer';
import CookieModal from '@/components/globais/CookieModal';
import ContactChatWidget from '@/components/globais/ContactChatWidget';
import QuickAuthModal from '@/components/globais/QuickAuthModal';
import QuickPasswordNoticeModal from '@/components/globais/QuickPasswordNoticeModal';
import Toast from '@/components/globais/Toast';
import SearchOverlay from '@/components/globais/SearchOverlay';
import NavigationTracker from '@/components/tracking/NavigationTracker';
import { activityLogger } from '@/services/activityLogger';

function App() {
  useCatalogBootstrap();
  const initializeAuth = useAuthStore(state => state.initialize);
  const userId = useAuthStore(state => state.userId);
  const profile = useAuthStore(state => state.profile);

  useEffect(() => {
    document.body.classList.add('app-ready');
    return () => {
      document.body.classList.remove('app-ready');
    };
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!userId || !profile) {
      return;
    }

    void activityLogger.claimCurrentIdentity();
  }, [profile, userId]);

  return (
    <>
      <NavigationTracker />
      <AppRoutes />
      <CartDrawer />
      <SearchOverlay />
      <CookieModal />
      <QuickAuthModal />
      <QuickPasswordNoticeModal />
      <ContactChatWidget />
      <Toast />
    </>
  );
}

export default App;
