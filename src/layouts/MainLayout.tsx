import { Outlet } from 'react-router-dom';
import AdminTopBar from '@/components/admin/AdminTopBar';
import Navbar from '@/components/globais/Navbar';
import Footer from '@/components/globais/Footer';
import PageTransition from '@/components/globais/PageTransition';
import TopLoadingBar from '@/components/globais/TopLoadingBar';
import { useScrollTop } from '@/hooks/useScrollTop';

export default function MainLayout() {
  useScrollTop();

  return (
    <div className="min-h-screen bg-ivory">
      <TopLoadingBar />
      <AdminTopBar />
      <Navbar />
      <main>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
