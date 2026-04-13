import { Navigate, Outlet } from 'react-router-dom';
import BrandLoader from '@/components/globais/BrandLoader';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AdminRoute() {
  const initialized = useAuthStore((state) => state.initialized);
  const loading = useAuthStore((state) => state.loading);
  const profile = useAuthStore((state) => state.profile);

  if (!initialized || loading) {
    return <BrandLoader />;
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  if (profile.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
