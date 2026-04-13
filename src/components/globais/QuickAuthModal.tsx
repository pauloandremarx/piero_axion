import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import FloatingInput from '@/components/globais/FloatingInput';
import { useAuthStore } from '@/stores/useAuthStore';
import { quickAuthService } from '@/services/quickAuthService';
import { useUIStore } from '@/stores/useUIStore';

export default function QuickAuthModal() {
  const quickAuthOpen = useUIStore((state) => state.quickAuthOpen);
  const quickAuthRedirectTo = useUIStore((state) => state.quickAuthRedirectTo);
  const closeQuickAuth = useUIStore((state) => state.closeQuickAuth);
  const openQuickPasswordNotice = useUIStore((state) => state.openQuickPasswordNotice);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: '', email: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!quickAuthOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [quickAuthOpen]);

  if (!quickAuthOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await quickAuthService.registerAndSignIn(form.nome, form.email);
      await refreshProfile();
      closeQuickAuth();
      openQuickPasswordNotice();
      navigate(quickAuthRedirectTo);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível criar a conta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-sm">
      <div className="flex min-h-screen items-start justify-center overflow-y-auto p-3 tablet:items-center tablet:p-4">
        <div className="relative max-h-[calc(100vh-1.5rem)] w-full max-w-xl overflow-y-auto border border-noir/10 bg-[rgba(247,243,238,0.98)] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.24)] tablet:max-h-[calc(100vh-2rem)] tablet:p-10">
          <button
            type="button"
            onClick={closeQuickAuth}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-noir/10 text-noir/70 transition hover:bg-noir hover:text-ivory tablet:right-5 tablet:top-5 tablet:h-10 tablet:w-10"
            aria-label="Fechar cadastro rápido"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-tobacco">
            Continue sua compra
          </p>
          <h2 className="mt-4 max-w-md font-display text-3xl leading-none tablet:text-5xl">
            Crie sua conta em um passo e finalize sem perder a sacola.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-noir/62 tablet:leading-7">
            Informe nome e e-mail. O acesso é criado e autenticado automaticamente para você não perder a compra.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
            <FloatingInput
              label="Nome completo"
              value={form.nome}
              onChange={(event) => setForm((current) => ({ ...current, nome: event.target.value }))}
              required
            />
            <FloatingInput
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
            {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 min-h-12 w-full px-4 text-center bg-noir text-[10px] font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-noir/90 disabled:cursor-not-allowed disabled:opacity-70 tablet:mt-4 tablet:h-14 tablet:text-[11px] tablet:tracking-[0.32em]"
            >
              {isSubmitting ? 'Criando acesso...' : 'Continuar com cadastro rápido'}
            </button>
          </form>

          <div className="mt-6 flex flex-col items-start gap-3 text-sm text-noir/58 tablet:flex-row tablet:flex-wrap tablet:items-center tablet:gap-4">
            <Link
              to="/cadastro"
              onClick={closeQuickAuth}
              state={{ from: quickAuthRedirectTo }}
              className="font-semibold text-noir transition hover:text-tobacco"
            >
              Ir para a página completa de cadastro
            </Link>
            <Link
              to="/login"
              onClick={closeQuickAuth}
              state={{ from: quickAuthRedirectTo }}
              className="font-semibold text-noir transition hover:text-tobacco"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
