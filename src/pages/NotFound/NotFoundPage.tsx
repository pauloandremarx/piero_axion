import Container from '@/components/globais/Container';
import EmptyState from '@/components/produtos/EmptyState';

export default function NotFoundPage() {
  return (
    <section className="section-space">
      <Container>
        <div className="mx-auto max-w-4xl rounded-[2.5rem] bg-noir px-6 py-20 text-center text-ivory tablet:px-10">
          <p className="text-[11px] font-bold uppercase tracking-luxe text-sand">Erro 404</p>
          <h1 className="mt-6 font-display text-7xl leading-none tablet:text-[8rem]">Página ausente</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/65">
            O destino procurado não integra esta coleção digital. Retorne à seleção principal.
          </p>
        </div>
        <div className="-mt-10">
          <EmptyState
            title="Retorne ao universo principal."
            description="A curadoria continua disponível na home e nas páginas de categoria."
            to="/"
            cta="Voltar para home"
          />
        </div>
      </Container>
    </section>
  );
}
