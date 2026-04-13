import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { adminService } from '@/services/adminService';
import type { ActivityLog } from '@/types/domain';

interface JourneySessionSummary {
  sessionId: string;
  customerEmail: string;
  customerName: string;
  steps: number;
  totalDurationMs: number;
  startedAt: string;
  endedAt: string;
  lastPath: string;
}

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

export default function AdminJourneyPage() {
  const [events, setEvents] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [customerEmail, setCustomerEmail] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const debouncedCustomerEmail = useDebouncedValue(customerEmail, 300);
  const debouncedSessionId = useDebouncedValue(sessionId, 300);

  useEffect(() => {
    async function loadJourneySessions() {
      setLoading(true);

      try {
        const data = await adminService.listJourneyEvents({
          customerEmail: debouncedCustomerEmail,
          sessionId: debouncedSessionId,
          dateFrom,
          dateTo,
          limit: 1000,
        });

        setEvents(data);
      } finally {
        setLoading(false);
      }
    }

    void loadJourneySessions();
  }, [dateFrom, dateTo, debouncedCustomerEmail, debouncedSessionId]);

  const sessionSummaries = useMemo<JourneySessionSummary[]>(() => {
    const sessions = new Map<string, JourneySessionSummary>();

    for (const event of events) {
      const current = sessions.get(event.sessionId);

      if (!current) {
        sessions.set(event.sessionId, {
          sessionId: event.sessionId,
          customerEmail: event.customerEmail || '-',
          customerName: event.customerName || 'Visitante',
          steps: 1,
          totalDurationMs: event.durationMs ?? 0,
          startedAt: event.occurredAt,
          endedAt: event.occurredAt,
          lastPath: event.path || '(sem rota)',
        });
        continue;
      }

      current.steps += 1;
      current.totalDurationMs += event.durationMs ?? 0;
      current.endedAt = event.occurredAt;
      current.lastPath = event.path || current.lastPath;
    }

    return Array.from(sessions.values()).sort(
      (left, right) => new Date(right.endedAt).getTime() - new Date(left.endedAt).getTime(),
    );
  }, [events]);

  const summaryItems = useMemo(
    () => [
      { label: 'Sessões filtradas', value: String(sessionSummaries.length) },
      { label: 'Eventos no filtro', value: String(events.length) },
      {
        label: 'Clientes únicos',
        value: String(new Set(sessionSummaries.map((session) => session.customerEmail)).size),
      },
      {
        label: 'Maior jornada',
        value: sessionSummaries.length
          ? formatDuration(Math.max(...sessionSummaries.map((session) => session.totalDurationMs)))
          : '-',
      },
    ],
    [events.length, sessionSummaries],
  );

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 border border-noir/10 bg-white p-5 tablet:grid-cols-[1.2fr_1fr_0.8fr_0.8fr_auto]">
        <input
          value={customerEmail}
          onChange={(event) => setCustomerEmail(event.target.value)}
          placeholder="Buscar cliente por email"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <input
          value={sessionId}
          onChange={(event) => setSessionId(event.target.value)}
          placeholder="Buscar sessão"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <input
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(event) => setDateTo(event.target.value)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <button
          type="button"
          onClick={() => {
            setCustomerEmail('');
            setSessionId('');
            setDateFrom('');
            setDateTo('');
          }}
          className="h-11 border border-noir/10 px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          Limpar
        </button>
      </div>

      {loading ? <AdminTableSkeleton rows={8} columns={6} /> : null}
      {!loading ? <AdminSummaryCards items={summaryItems} /> : null}

      {!loading && sessionSummaries.length === 0 ? (
        <div className="border border-noir/10 bg-white p-8 text-sm text-noir/55">
          Nenhuma sessão de jornada encontrada com os filtros atuais.
        </div>
      ) : null}

      {!loading && sessionSummaries.length > 0 ? (
        <div className="min-w-0 border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
                Jornada por cliente
              </p>
              <h2 className="mt-3 font-display text-4xl">Sessões rastreadas</h2>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
              {sessionSummaries.length} sessões
            </span>
          </div>

          <div className="mt-8 grid gap-4">
            {sessionSummaries.map((session) => (
              <article
                key={session.sessionId}
                className="grid gap-4 border border-noir/10 bg-[#F7F4EF] p-5 tablet:grid-cols-[minmax(0,1.2fr)_0.9fr_auto]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-noir">{session.customerName}</p>
                  <p className="mt-1 break-all text-xs text-noir/52">{session.customerEmail}</p>
                  <p className="mt-3 break-all text-[11px] text-noir/42">{session.sessionId}</p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-noir/56">
                    Última página: {session.lastPath}
                  </p>
                </div>
                <div className="grid gap-2 text-[11px] uppercase tracking-[0.16em] text-noir/56">
                  <span>{session.steps} passos</span>
                  <span>Total {formatDuration(session.totalDurationMs)}</span>
                  <span>Início {new Date(session.startedAt).toLocaleString('pt-BR')}</span>
                  <span>Fim {new Date(session.endedAt).toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex items-center">
                  <Link
                    to={`/admin/jornada/${encodeURIComponent(session.sessionId)}`}
                    className="inline-flex h-11 items-center justify-center border border-noir bg-noir px-5 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory transition hover:bg-noir/90"
                  >
                    Ver árvore
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
