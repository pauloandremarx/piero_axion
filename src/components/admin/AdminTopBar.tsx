import { Shield, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '@/components/globais/Container';
import { useAuthStore } from '@/stores/useAuthStore';

const adminLinks = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/produtos', label: 'Produtos' },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/clientes', label: 'Clientes' },
  { to: '/admin/newsletter', label: 'Newsletter' },
  { to: '/admin/logs', label: 'Logs' },
  { to: '/admin/jornada', label: 'Jornada' },
];

export default function AdminTopBar() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const signOut = useAuthStore((state) => state.signOut);

  if (profile?.role !== 'admin') {
    return null;
  }

  return (
    <div className="border-b border-[#C6A15B]/20 bg-noir text-ivory">
      <Container>
        <div className="flex min-h-[42px] items-center justify-between gap-3 py-2 tablet:min-h-[46px] tablet:py-0">
          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#C6A15B]">
            <Shield className="h-4 w-4" />
            <span className="tablet:hidden">Admin</span>
            <span className="hidden tablet:inline">Modo administrador</span>
            <span className="hidden text-white/55 tablet:inline">{profile.email}</span>
          </div>

          <div className="hidden items-center gap-4 text-[10px] uppercase tracking-[0.22em] text-white/72 tablet:flex">
            {adminLinks.map((link) => (
              <Link key={link.to} to={link.to} className="transition hover:text-[#C6A15B]">
                {link.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white transition hover:text-[#C6A15B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </Container>
    </div>
  );
}
