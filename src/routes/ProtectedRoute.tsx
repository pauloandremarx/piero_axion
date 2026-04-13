import { Navigate, Outlet, useLocation } from 'react-router-dom';
import BrandLoader from '@/components/globais/BrandLoader';
import { useAuthStore } from '@/stores/useAuthStore';

export default function ProtectedRoute() {
  const initialized = useAuthStore((state) => state.initialized);
  const loading = useAuthStore((state) => state.loading);
  const userId = useAuthStore((state) => state.userId);
  const location = useLocation();

  if (!initialized || loading) {
    return <BrandLoader />;
  }

  if (!userId) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
