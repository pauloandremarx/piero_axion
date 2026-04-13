import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  cta?: string;
  to?: string;
}

export default function EmptyState({
  title,
  description,
  cta = 'Explorar coleção',
  to = '/produtos',
}: EmptyStateProps) {
  return (
    <div className="glass-panel flex min-h-[280px] flex-col items-center justify-center p-8 text-center">
      <h3 className="font-display text-4xl">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-7 text-noir/60">{description}</p>
      <Link
        to={to}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-ivory"
      >
        {cta}
      </Link>
    </div>
  );
}
