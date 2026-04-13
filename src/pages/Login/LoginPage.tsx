import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Container from '@/components/globais/Container';
import FloatingInput from '@/components/globais/FloatingInput';
import { useAuthStore } from '@/stores/useAuthStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const signIn = useAuthStore((state) => state.signIn);
  const profile = useAuthStore((state) => state.profile);
  const loading = useAuthStore((state) => state.loading);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    try {
      await signIn({ email, senha: password });
      const nextProfile = useAuthStore.getState().profile ?? profile;
      navigate(nextProfile?.role === 'admin' ? '/admin' : redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível autenticar.');
    }
  };

  return (
    <section className="section-space">
      <Container className="max-w-md">
        <div className="border border-noir/10 bg-white p-8">
          <h1 className="mb-10 text-center font-display text-4xl">Acesso Cliente</h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <FloatingInput
              label="E-mail"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <FloatingInput
              label="Senha"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 h-14 w-full bg-noir text-[11px] font-bold uppercase tracking-[0.28em] text-ivory"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-noir/60">
            Ainda não possui conta?{' '}
            <Link to="/cadastro" className="font-semibold text-noir">
              Criar conta
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
