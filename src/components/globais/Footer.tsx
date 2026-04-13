import { Instagram, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { newsletterService } from '@/services/newsletterService';
import { useUIStore } from '@/stores/useUIStore';
import Container from './Container';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const showToast = useUIStore((state) => state.showToast);

  return (
    <footer className="border-t border-noir/10 bg-noir text-ivory">
      <Container className="py-10 tablet:py-14">
        <div className="grid gap-10 tablet:grid-cols-2 desktop:grid-cols-4">
          <div>
            <p className="font-display text-3xl tracking-[0.16em]">PIERO AXIOM</p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
              Curadoria de peças e acessórios com presença rara, acabamento silencioso e desejo duradouro.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-luxe text-sand">Institucional</p>
            <div className="mt-4 grid gap-3 text-sm text-white/70">
              <Link to="/">Sobre a marca</Link>
              <Link to="/produtos">Coleções</Link>
              <Link to="/lojas">Nossas lojas</Link>
              <Link to="/checkout">Entrega e pagamento</Link>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-luxe text-sand">Contato</p>
            <div className="mt-4 grid gap-3 text-sm text-white/70">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Avenida Montaigne, 88, São Paulo
              </span>
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> +55 11 4000-1889
              </span>
              <span className="flex items-center gap-2">
                <Instagram className="h-4 w-4" /> @pieroaxiom
              </span>
            </div>
          </div>
          <div className="flex flex-col justify-between">
            <p className="text-[11px] font-bold uppercase tracking-luxe text-sand">Newsletter Privada</p>
            <p className="mt-4 text-sm leading-7 text-white/65">
              Receba pré-lançamentos, peças em edição reduzida e convites para coleções reservadas.
            </p>
            <form
              className="mt-5 flex flex-col items-stretch gap-2 tablet:flex-row"
              onSubmit={async (event) => {
                event.preventDefault();
                setSubmitting(true);

                try {
                  await newsletterService.subscribe(email);
                  setEmail('');
                  showToast({
                    title: 'Newsletter',
                    description: 'Seu email foi adicionado com sucesso.',
                  });
                } catch (error) {
                  showToast({
                    title: 'Newsletter',
                    description: error instanceof Error ? error.message : 'Não foi possível cadastrar o email.',
                  });
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Seu melhor email"
                disabled={submitting}
                className="block min-h-12 w-full flex-1 appearance-none border border-[#2A2A2A] bg-[#0A0A0A] px-4 py-0 text-sm leading-none text-[#F5F5F5] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#3A3A3A] focus:border-[#C6A15B] focus:ring-1 focus:ring-[#C6A15B]/35 disabled:cursor-not-allowed disabled:border-[#232323] disabled:text-[#7b7b83] disabled:placeholder:text-[#66666d] tablet:min-h-11"
              />
              <button
                type="submit"
                disabled={submitting}
                className="min-h-12 w-full border border-[#C6A15B] bg-[#C6A15B] px-5 py-0 text-[10px] font-bold uppercase tracking-[0.22em] text-[#0A0A0A] transition hover:border-[#d5b06f] hover:bg-[#d5b06f] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40 disabled:cursor-not-allowed disabled:border-[#5f5132] disabled:bg-[#5f5132] disabled:text-[#0A0A0A]/65 tablet:min-h-11 tablet:w-auto"
              >
                {submitting ? '...' : 'Entrar'}
              </button>
            </form>
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-white/40">
              © 2026 Piero Axiom. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
