import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BackButton({ fallback = '/produtos' }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(fallback);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-noir/10 bg-white/80 px-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-noir/70 transition hover:text-noir"
    >
      <ArrowLeft className="h-4 w-4" />
      Voltar
    </button>
  );
}
