import { Heart, Menu, Search, ShoppingBag, User, X, ChevronRight, LogOut } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from './Container';
import { useUIStore } from '@/stores/useUIStore';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';

const categoryGroups = [
  {
    title: 'Homem',
    slug: 'homem',
    links: ['Camisa', 'Vestido', 'Chapéu'],
  },
  {
    title: 'Mulher',
    slug: 'mulher',
    links: ['Camisa', 'Vestido', 'Chapéu'],
  },
];

export default function Navbar() {
  const navigate = useNavigate();
  const mobileMenuOpen = useUIStore((state) => state.mobileMenuOpen);
  const setMobileMenuOpen = useUIStore((state) => state.setMobileMenuOpen);
  const searchOpen = useUIStore((state) => state.searchOpen);
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);
  const favoritesCount = useUIStore((state) => state.favorites.length);
  const cartItemsCount = useCartStore((state) => state.items.reduce((acc, item) => acc + item.quantity, 0));
  const openCart = useCartStore((state) => state.openCart);
  const profile = useAuthStore((state) => state.profile);
  const signOut = useAuthStore((state) => state.signOut);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="soft-backdrop sticky top-0 z-50 border-b border-noir/10 bg-ivory/90">
      <Container>
        <div className="grid min-h-[70px] grid-cols-[1fr_auto_1fr] items-center gap-2 tablet:min-h-[78px] tablet:gap-4">
          <div className="flex min-w-0 items-center justify-start gap-2 tablet:gap-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                if (searchOpen) setSearchOpen(false);
              }}
              className="flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:hidden"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                if (searchOpen) setSearchOpen(false);
              }}
              className="hidden h-10 w-10 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:flex"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                if (mobileMenuOpen) setMobileMenuOpen(false);
              }}
              className="flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:h-10 tablet:w-10"
              aria-label="Abrir busca"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>

          <Link
            to="/"
            className="justify-self-center whitespace-nowrap font-display text-[clamp(0.86rem,3.8vw,1.08rem)] tracking-[0.08em] text-noir tablet:text-[1.7rem] tablet:tracking-[0.16em]"
          >
            PIERO AXIOM
          </Link>

          <div className="flex min-w-0 items-center justify-end gap-2 tablet:gap-3">
            <Link
              to="/favoritos"
              className="relative flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:h-10 tablet:w-10"
              aria-label="Ver favoritos"
            >
              <Heart className="h-4 w-4" />
              {favoritesCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center bg-tobacco text-[9px] font-bold text-ivory">
                  {favoritesCount}
                </span>
              )}
            </Link>
            <Link
              to={profile ? '/minha-conta' : '/login'}
              className="relative flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:h-10 tablet:w-10"
              aria-label="Minha conta"
            >
              <User className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/80 transition hover:bg-black/[0.03] hover:text-noir tablet:h-10 tablet:w-10"
              aria-label="Abrir carrinho"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartItemsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center bg-noir text-[9px] font-bold text-ivory">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </Container>
      </header>

      <div
        className={`fixed inset-0 z-[120] transition-opacity duration-300 ${
          mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="absolute inset-0 bg-black/18"
          aria-label="Fechar menu"
        />

        <aside
          className={`absolute left-0 top-0 h-full w-[200px] border-r border-noir/10 bg-white shadow-[22px_0_48px_rgba(0,0,0,0.12)] transition-transform duration-300 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-[78px] items-center justify-between border-b border-noir/8 px-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-noir/72 transition hover:text-noir"
                aria-label="Fechar menu"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-noir/72 transition hover:text-noir"
                aria-label="Abrir busca"
              >
                <Search className="h-4 w-4" />
                <span>Buscar</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <div className="grid gap-6">
                {categoryGroups.map((group) => (
                  <div key={group.title} className="border-b border-noir/6 pb-5">
                    <Link
                      to={`/categoria/${group.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-[12px] uppercase tracking-[0.28em] text-noir/48 transition hover:text-noir"
                    >
                      {group.title}
                    </Link>
                    <div className="mt-3 grid gap-1">
                      {group.links.map((link) => (
                        <Link
                          key={`${group.title}-${link}`}
                          to={`/produtos?subcategoria=${encodeURIComponent(link)}&genero=${encodeURIComponent(group.title)}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-9 items-center justify-between py-1 text-[13px] text-noir transition hover:text-tobacco"
                        >
                          <span>{link}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-noir/35" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-noir/8 px-4 py-4">
              <div className="border-b border-noir/8 pb-3">
                <Link
                  to="/produtos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[10px] uppercase tracking-[0.26em] text-noir/58 transition hover:text-noir"
                >
                  Minha coleção
                </Link>
              </div>

              <div className="grid gap-2 pt-3">
                {profile?.role === 'admin' ? (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[10px] uppercase tracking-[0.26em] text-noir/58 transition hover:text-noir"
                  >
                    Administração
                  </Link>
                ) : null}
                {profile ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      setMobileMenuOpen(false);
                      navigate('/');
                    }}
                    className="inline-flex items-center gap-2 text-left text-[10px] uppercase tracking-[0.26em] text-noir/36 transition hover:text-noir"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Deslogar</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
