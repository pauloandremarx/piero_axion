import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Container from '@/components/globais/Container';

export default function CheckoutCancelPage() {
  return (
    <section className="section-space">
      <Container className="max-w-3xl">
        <div className="glass-panel p-8 tablet:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-noir/10 text-noir">
            <AlertCircle className="h-7 w-7" />
          </div>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">
            Checkout interrompido
          </p>
          <h1 className="mt-4 font-display text-5xl leading-tight">Seu pedido ainda não foi concluído.</h1>
          <p className="mt-4 text-sm leading-7 text-noir/65">
            Os itens continuam no carrinho para você revisar e tentar novamente quando quiser.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/checkout"
              className="inline-flex h-12 items-center justify-center bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.24em] text-ivory"
            >
              Voltar ao checkout
            </Link>
            <Link
              to="/produtos"
              className="inline-flex h-12 items-center justify-center border border-noir px-6 text-[11px] font-bold uppercase tracking-[0.24em] text-noir"
            >
              Voltar à coleção
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
