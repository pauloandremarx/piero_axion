import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { useUIStore } from '@/stores/useUIStore';

export default function Toast() {
  const toast = useUIStore((state) => state.toast);
  const clearToast = useUIStore((state) => state.clearToast);
  const isCentered = toast?.position === 'center';

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(clearToast, 2200);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      className={`pointer-events-none fixed left-1/2 z-[70] w-[calc(100%-2em)] max-w-md rounded-[1.6rem] border border-white/10 bg-noir px-5 py-4 text-ivory shadow-luxe transition-all ${
        isCentered
          ? 'top-1/2 -translate-x-1/2 -translate-y-1/2'
          : 'bottom-6 -translate-x-1/2'
      }`}
    >
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-sand" />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-luxe text-sand">{toast.title}</p>
          <p className="mt-1 text-sm text-white/80">{toast.description}</p>
        </div>
      </div>
    </div>
  );
}
