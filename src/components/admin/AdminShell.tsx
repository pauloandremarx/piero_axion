import { ChevronDown, LayoutDashboard, Megaphone, Menu, Package, Route, ScrollText, ShoppingBag, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Container from '@/components/globais/Container';

type AdminGroupKey = 'dashboard' | 'produtos' | 'pedidos' | 'clientes' | 'newsletter' | 'logs' | 'jornada';

interface AdminGroup {
  key: AdminGroupKey;
  label: string;
  icon: typeof LayoutDashboard;
  items: Array<{
    to: string;
    label: string;
  }>;
}

const adminNavGroups: AdminGroup[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    items: [{ to: '/admin', label: 'Visão geral' }],
  },
  {
    key: 'produtos',
    label: 'Produtos',
    icon: Package,
    items: [
      { to: '/admin/produtos', label: 'Listar produtos' },
      { to: '/admin/produtos/novo', label: 'Cadastrar novo produto' },
    ],
  },
  {
    key: 'pedidos',
    label: 'Pedidos',
    icon: ShoppingBag,
    items: [{ to: '/admin/pedidos', label: 'Listar pedidos' }],
  },
  {
    key: 'clientes',
    label: 'Clientes',
    icon: Users,
    items: [{ to: '/admin/clientes', label: 'Listar clientes' }],
  },
  {
    key: 'newsletter',
    label: 'Newsletter',
    icon: Megaphone,
    items: [{ to: '/admin/newsletter', label: 'Leads newsletter' }],
  },
  {
    key: 'logs',
    label: 'Logs',
    icon: ScrollText,
    items: [{ to: '/admin/logs', label: 'Auditoria geral' }],
  },
  {
    key: 'jornada',
    label: 'Jornada',
    icon: Route,
    items: [{ to: '/admin/jornada', label: 'Arvore de navegacao' }],
  },
];

function isActivePath(currentPath: string, itemPath: string) {
  if (itemPath === '/admin') {
    return currentPath === itemPath;
  }

  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);
}

function findActiveGroup(pathname: string): AdminGroupKey {
  const match = adminNavGroups.find((group) =>
    group.items.some((item) => isActivePath(pathname, item.to)),
  );

  return match?.key ?? 'dashboard';
}

export default function AdminShell() {
  const location = useLocation();
  const [activeGroup, setActiveGroup] = useState<AdminGroupKey>(() => findActiveGroup(location.pathname));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  useEffect(() => {
    setActiveGroup(findActiveGroup(location.pathname));
    setMobileNavOpen(false);
    setPendingPath(null);
  }, [location.pathname]);

  const currentGroup = adminNavGroups.find((group) => group.key === activeGroup) ?? adminNavGroups[0];

  function renderNav() {
    return (
      <nav className="grid">
        {adminNavGroups.map((group) => {
          const Icon = group.icon;
          const groupIsActive = group.items.some((item) => isActivePath(location.pathname, item.to));
          const isExpanded = activeGroup === group.key;

          return (
            <div key={group.key} className="border-b border-noir/8 last:border-b-0">
              <button
                type="button"
                onClick={() => setActiveGroup(group.key)}
                className={`flex w-full items-center justify-between px-5 py-4 text-left text-[11px] font-bold uppercase tracking-[0.2em] transition ${
                  groupIsActive || isExpanded
                    ? 'bg-noir text-ivory'
                    : 'text-noir/62 hover:bg-noir/[0.03] hover:text-noir'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  <span>{group.label}</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              <div
                className={`grid overflow-hidden transition-[grid-template-rows] duration-200 ${
                  isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="min-h-0 bg-[#f7f4ef]">
                  <div className="grid px-3 py-2">
                    {group.items.map((item) => {
                      const itemIsActive = isActivePath(location.pathname, item.to);

                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => {
                            setPendingPath(item.to);
                            setMobileNavOpen(false);
                          }}
                          className={`px-4 py-3 text-[11px] uppercase tracking-[0.2em] transition ${
                            itemIsActive
                              ? 'bg-[#C6A15B] text-noir'
                              : 'text-noir/60 hover:bg-white hover:text-noir'
                          }`}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span>{item.label}</span>
                            {pendingPath === item.to ? (
                              <span className="h-1.5 w-1.5 animate-pulse bg-[#C6A15B]" />
                            ) : null}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <section className="section-space">
      <Container>
        <div className="relative mb-3 h-[2px] overflow-hidden bg-transparent">
          {pendingPath ? <div className="absolute inset-0 animate-pulse bg-[#C6A15B]" /> : null}
        </div>
        <div className="mb-6 tablet:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">
            Administração
          </p>
          <h1 className="mt-3 font-display text-4xl tablet:mt-4 tablet:text-5xl">Painel Piero Axiom</h1>
        </div>

        <div className="mb-4 flex items-center justify-between border border-noir/10 bg-white px-4 py-3 desktop:hidden">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-noir/42">Admin</p>
            <p className="mt-1 text-sm uppercase tracking-[0.18em] text-noir">{currentGroup.label}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center border border-noir/10 text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
            aria-label="Abrir menu administrativo"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <div className="grid items-start gap-6 desktop:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden w-[280px] self-start border border-noir/10 bg-white desktop:block">
            {renderNav()}
          </aside>

          <div className="min-w-0 overflow-x-hidden">
            <Outlet />
          </div>
        </div>

        <div
          className={`fixed inset-0 z-[130] transition-opacity duration-200 desktop:hidden ${
            mobileNavOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
          aria-hidden={!mobileNavOpen}
        >
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar menu administrativo"
          />
          <aside
            className={`absolute right-0 top-0 h-full w-[88vw] max-w-[360px] border-l border-[#2A2A2A] bg-[#F5F5F5] shadow-[-18px_0_48px_rgba(0,0,0,0.18)] transition-transform duration-200 ${
              mobileNavOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex items-center justify-between border-b border-noir/10 bg-noir px-4 py-4 text-ivory">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C6A15B]">Admin</p>
                <p className="mt-1 text-sm uppercase tracking-[0.16em] text-white/88">Navegação</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center border border-white/12 text-white transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
                aria-label="Fechar menu administrativo"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-[calc(100%-73px)] overflow-y-auto">{renderNav()}</div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
