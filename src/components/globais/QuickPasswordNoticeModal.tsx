import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';

export default function QuickPasswordNoticeModal() {
  const isOpen = useUIStore((state) => state.quickPasswordNoticeOpen);
  const closeQuickPasswordNotice = useUIStore((state) => state.closeQuickPasswordNotice);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[96] bg-black/45 backdrop-blur-sm">
      <div className="flex min-h-screen items-center justify-center p-3 tablet:p-4">
        <div className="relative w-full max-w-lg border border-noir/10 bg-[rgba(247,243,238,0.98)] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.24)] tablet:p-8">
          <button
            type="button"
            onClick={closeQuickPasswordNotice}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/70 transition hover:bg-noir hover:text-ivory"
            aria-label="Fechar aviso de senha"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-tobacco">
            Acesso criado
          </p>
          <h2 className="mt-4 font-display text-3xl leading-none tablet:text-4xl">
            Defina sua senha depois da compra.
          </h2>
          <p className="mt-4 text-sm leading-7 text-noir/62">
            Seu acesso rápido foi criado com uma credencial temporária. Para voltar a entrar normalmente,
            defina ou atualize sua senha em Meu Perfil.
          </p>

          <div className="mt-6 flex flex-col gap-3 tablet:flex-row">
            <Link
              to="/minha-conta"
              onClick={closeQuickPasswordNotice}
              className="inline-flex h-12 items-center justify-center bg-noir px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-ivory"
            >
              Ir para meu perfil
            </Link>
            <button
              type="button"
              onClick={closeQuickPasswordNotice}
              className="inline-flex h-12 items-center justify-center border border-noir px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-noir"
            >
              Continuar compra
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
