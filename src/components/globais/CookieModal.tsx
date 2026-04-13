import { useUIStore } from '@/stores/useUIStore';

export default function CookieModal() {
  const hydrated = useUIStore((state) => state.hydrated);
  const cookiesAccepted = useUIStore((state) => state.cookiesAccepted);
  const acceptCookies = useUIStore((state) => state.acceptCookies);

  if (!hydrated) return null;
  if (cookiesAccepted) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2em)] max-w-3xl -translate-x-1/2 rounded-[1.75rem] border border-noir/10 bg-white/95 p-5 shadow-luxe backdrop-blur-xl">
      <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-luxe text-tobacco">Política de cookies</p>
          <p className="mt-2 text-sm leading-7 text-noir/65">
            Usamos cookies para personalizar sua navegação, medir performance e preservar uma experiência refinada.
          </p>
        </div>
        <button
          type="button"
          onClick={acceptCookies}
          className="h-11 rounded-full bg-noir px-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-ivory"
        >
          Aceitar
        </button>
      </div>
    </div>
  );
}
