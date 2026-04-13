import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import BrandLoader from '@/components/globais/BrandLoader';
import MainLayout from '@/layouts/MainLayout';
import AdminRoute from './AdminRoute';
import ProtectedRoute from './ProtectedRoute';

const HomePage = lazy(() => import('@/pages/Home/HomePage'));
const LoginPage = lazy(() => import('@/pages/Login/LoginPage'));
const CadastroPage = lazy(() => import('@/pages/Cadastro/CadastroPage'));
const ProdutoPage = lazy(() => import('@/pages/Produto/ProdutoPage'));
const CategoriaPage = lazy(() => import('@/pages/Categoria/CategoriaPage'));
const BuscaPage = lazy(() => import('@/pages/Busca/BuscaPage'));
const FavoritosPage = lazy(() => import('@/pages/Favoritos/FavoritosPage'));
const CheckoutPage = lazy(() => import('@/pages/Checkout/CheckoutPage'));
const CheckoutSuccessPage = lazy(() => import('@/pages/CheckoutSuccess/CheckoutSuccessPage'));
const CheckoutCancelPage = lazy(() => import('@/pages/CheckoutCancel/CheckoutCancelPage'));
const ProdutosPage = lazy(() => import('@/pages/Produtos/ProdutosPage'));
const LojasPage = lazy(() => import('@/pages/Lojas/LojasPage'));
const MinhaContaPage = lazy(() => import('@/pages/MinhaConta/MinhaContaPage'));
const AdminLayout = lazy(() => import('@/pages/Admin/AdminLayout'));
const AdminPage = lazy(() => import('@/pages/Admin/AdminPage'));
const AdminProductsPage = lazy(() => import('@/pages/Admin/AdminProductsPage'));
const AdminProductCreatePage = lazy(() => import('@/pages/Admin/AdminProductCreatePage'));
const AdminProductEditPage = lazy(() => import('@/pages/Admin/AdminProductEditPage'));
const AdminOrdersPage = lazy(() => import('@/pages/Admin/AdminOrdersPage'));
const AdminCustomersPage = lazy(() => import('@/pages/Admin/AdminCustomersPage'));
const AdminNewsletterPage = lazy(() => import('@/pages/Admin/AdminNewsletterPage'));
const AdminLogsPage = lazy(() => import('@/pages/Admin/AdminLogsPage'));
const AdminJourneyPage = lazy(() => import('@/pages/Admin/AdminJourneyPage'));
const AdminJourneyDetailPage = lazy(() => import('@/pages/Admin/AdminJourneyDetailPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFound/NotFoundPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<BrandLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/produto/:slug" element={<ProdutoPage />} />
          <Route path="/categoria/:slug" element={<CategoriaPage />} />
          <Route path="/busca" element={<BuscaPage />} />
          <Route path="/favoritos" element={<FavoritosPage />} />
          <Route path="/produtos" element={<ProdutosPage />} />
          <Route path="/lojas" element={<LojasPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/sucesso" element={<CheckoutSuccessPage />} />
            <Route path="/checkout/cancelado" element={<CheckoutCancelPage />} />
            <Route path="/minha-conta" element={<MinhaContaPage />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminPage />} />
              <Route path="produtos" element={<AdminProductsPage />} />
              <Route path="produtos/novo" element={<AdminProductCreatePage />} />
              <Route path="produtos/:id/editar" element={<AdminProductEditPage />} />
              <Route path="pedidos" element={<AdminOrdersPage />} />
              <Route path="clientes" element={<AdminCustomersPage />} />
              <Route path="newsletter" element={<AdminNewsletterPage />} />
              <Route path="logs" element={<AdminLogsPage />} />
              <Route path="jornada" element={<AdminJourneyPage />} />
              <Route path="jornada/:sessionId" element={<AdminJourneyDetailPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
