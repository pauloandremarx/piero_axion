import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, Clock3, Route, ScanSearch } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { adminService } from '@/services/adminService';
import type { ActivityLog } from '@/types/domain';

function formatDuration(durationMs: number) {
  if (!durationMs) {
    return '-';
  }

  if (durationMs < 1000) {
    return `${durationMs} ms`;
  }

  if (durationMs < 60_000) {
    return `${(durationMs / 1000).toFixed(1)} s`;
  }

  return `${(durationMs / 60_000).toFixed(1)} min`;
}

export default function AdminJourneyDetailPage() {
  const { sessionId = '' } = useParams();
  const decodedSessionId = decodeURIComponent(sessionId);
  const [events, setEvents] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJourneyDetail() {
      setLoading(true);

      try {
        const data = await adminService.listJourneyEvents({
          sessionId: decodedSessionId,
          limit: 1000,
        });

        setEvents(data);
      } finally {
        setLoading(false);
      }
    }

    if (decodedSessionId) {
      void loadJourneyDetail();
    } else {
      setLoading(false);
    }
  }, [decodedSessionId]);

  const firstEvent = events[0];
  const lastEvent = events[events.length - 1];
  const hottestEvent = useMemo(
    () =>
      [...events].sort((left, right) => (right.durationMs ?? 0) - (left.durationMs ?? 0))[0] ?? null,
    [events],
  );

  const summaryItems = useMemo(
    () => [
      { label: 'Passos', value: String(events.length) },
      { label: 'Páginas únicas', value: String(new Set(events.map((event) => event.path || '(sem rota)')).size) },
      {
        label: 'Tempo total',
        value: formatDuration(events.reduce((total, event) => total + (event.durationMs ?? 0), 0)),
      },
      {
        label: 'Ponto de maior permanência',
        value: hottestEvent?.path || '-',
      },
    ],
    [events, hottestEvent],
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-noir/10 bg-white p-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Jornada individual</p>
          <h2 className="mt-3 font-display text-4xl">Árvore do cliente</h2>
          <p className="mt-3 break-all text-sm text-noir/58">{decodedSessionId}</p>
        </div>
        <Link
          to="/admin/jornada"
          className="inline-flex h-11 items-center justify-center border border-noir/10 px-5 text-[11px] font-bold uppercase tracking-[0.2em] text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          Voltar para sessões
        </Link>
      </div>

      {loading ? <AdminTableSkeleton rows={8} columns={5} /> : null}
      {!loading && events.length > 0 ? <AdminSummaryCards items={summaryItems} /> : null}

      {!loading && events.length === 0 ? (
        <div className="border border-noir/10 bg-white p-8 text-sm text-noir/55">
          Não foi encontrada nenhuma navegação para essa sessão.
        </div>
      ) : null}

      {!loading && events.length > 0 ? (
        <>
          <div className="grid gap-6 tablet:grid-cols-2">
            <div className="border border-noir/10 bg-white p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Cliente</p>
              <h3 className="mt-3 text-lg font-semibold text-noir">{firstEvent?.customerName || 'Visitante'}</h3>
              <p className="mt-2 break-all text-sm text-noir/56">{firstEvent?.customerEmail || '-'}</p>
            </div>
            <div className="border border-noir/10 bg-white p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Janela da sessão</p>
              <p className="mt-3 text-sm text-noir/62">Início: {firstEvent ? new Date(firstEvent.occurredAt).toLocaleString('pt-BR') : '-'}</p>
              <p className="mt-2 text-sm text-noir/62">Fim: {lastEvent ? new Date(lastEvent.occurredAt).toLocaleString('pt-BR') : '-'}</p>
            </div>
          </div>

          <div className="border border-noir/10 bg-[#F7F4EF] p-6 tablet:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Árvore calculada</p>
            <h2 className="mt-3 font-display text-4xl">Caminho individual</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-noir/62">
              Esta visualização representa apenas a jornada da sessão selecionada. O fluxo foi organizado em coluna única,
              centralizado, para crescer para baixo sem empurrar o layout para a direita.
            </p>

            <div className="mt-6 border border-noir/10 bg-white/75 p-3 tablet:p-4">
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-noir/8 pb-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-noir/46">
                  Navegação da sessão
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-noir/42">
                  Scroll interno para rastros longos
                </p>
              </div>
              <div className="grid max-h-[720px] gap-3 overflow-y-auto pr-1">
                {events.map((event, index) => (
                  <div key={event.id} className="grid justify-items-center gap-3">
                    <article className="w-full max-w-2xl border border-noir/10 bg-white px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.04)]">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-noir/40">
                            <Route className="h-3.5 w-3.5 text-[#C6A15B]" />
                            <span>Passo {index + 1}</span>
                          </div>
                          <h3 className="mt-2 break-all text-sm font-semibold leading-5 text-noir">
                            {event.path || '(sem rota)'}
                          </h3>
                          <div className="mt-3 grid gap-1 text-[11px] text-noir/55">
                            <p className="flex items-center gap-2">
                              <Clock3 className="h-3.5 w-3.5 text-[#C6A15B]" />
                              <span>Tempo: {formatDuration(event.durationMs ?? 0)}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <ScanSearch className="h-3.5 w-3.5 text-[#C6A15B]" />
                              <span>Origem: {event.referrerPath || 'Entrada direta'}</span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right text-[10px] uppercase tracking-[0.16em] text-noir/48">
                          <p>{new Date(event.occurredAt).toLocaleTimeString('pt-BR')}</p>
                          {event.message ? <p className="mt-2 max-w-[180px] break-words normal-case tracking-normal">{event.message}</p> : null}
                        </div>
                      </div>
                    </article>

                    {index < events.length - 1 ? (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-noir/10 bg-[#F7F4EF] text-[#C6A15B]">
                        <ArrowDown className="h-4 w-4" />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
