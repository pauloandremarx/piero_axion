import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Container from '@/components/globais/Container';
import FloatingInput from '@/components/globais/FloatingInput';
import { useAuthStore } from '@/stores/useAuthStore';

export default function CadastroPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const signUp = useAuthStore((state) => state.signUp);
  const loading = useAuthStore((state) => state.loading);
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await signUp(form);
      setSuccessMessage('Conta criada. Você já pode seguir para a experiência de compra.');
      navigate(redirectTo);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível criar a conta.');
    }
  };

  return (
    <section className="section-space">
      <Container>
        <div className="mx-auto grid max-w-6xl gap-6 desktop:grid-cols-[1fr_1fr]">
          <div className="glass-panel p-8 tablet:p-10">
            <p className="text-[11px] font-bold uppercase tracking-luxe text-tobacco">Cadastro</p>
            <h1 className="mt-4 font-display text-6xl leading-none">Crie sua conta Piero Axiom.</h1>
            <p className="mt-4 text-sm leading-7 text-noir/65">
              Seu perfil fica integrado ao Supabase Auth e já prepara o histórico de pedidos e a área do cliente.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="rounded-[2rem] bg-[#efe8df] p-8 tablet:p-10">
            <div className="grid gap-6">
              <FloatingInput
                label="Nome completo"
                value={form.nome}
                onChange={(event) => setForm((prev) => ({ ...prev, nome: event.target.value }))}
                required
              />
              <FloatingInput
                label="E-mail"
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                required
              />
              <FloatingInput
                label="Senha"
                type="password"
                value={form.senha}
                onChange={(event) => setForm((prev) => ({ ...prev, senha: event.target.value }))}
                required
              />
              {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
              {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}
              <button
                type="submit"
                disabled={loading}
                className="mt-4 h-14 bg-noir text-[11px] font-bold uppercase tracking-[0.28em] text-ivory"
              >
                {loading ? 'Criando...' : 'Criar conta'}
              </button>
            </div>
            <p className="mt-6 text-sm text-noir/60">
              Já possui conta?{' '}
              <Link to="/login" className="font-semibold text-noir">
                Entrar
              </Link>
            </p>
          </form>
        </div>
      </Container>
    </section>
  );
}
