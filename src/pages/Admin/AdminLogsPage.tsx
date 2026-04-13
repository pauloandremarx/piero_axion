import { useEffect, useMemo, useState } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { adminService } from '@/services/adminService';
import type { ActivityLog } from '@/types/domain';

type RequestKindFilter = 'all' | 'GET' | 'POST';
type StatusFilter = 'all' | 'success' | 'error';
type CategoryFilter = 'all' | 'navigation' | 'checkout' | 'admin' | 'profile' | 'newsletter' | 'system';

function formatDuration(durationMs: number | null) {
  if (!durationMs || durationMs < 1000) {
    return durationMs ? `${durationMs} ms` : '-';
  }

  const seconds = durationMs / 1000;

  if (seconds < 60) {
    return `${seconds.toFixed(1)} s`;
  }

  return `${(seconds / 60).toFixed(1)} min`;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [requestKind, setRequestKind] = useState<RequestKindFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [customerEmail, setCustomerEmail] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const pageSize = 20;
  const debouncedSearch = useDebouncedValue(search, 300);
  const debouncedCustomerEmail = useDebouncedValue(customerEmail, 300);

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);

      try {
        const result = await adminService.listActivityLogsPage({
          page: currentPage,
          pageSize,
          requestKind,
          status,
          category,
          customerEmail: debouncedCustomerEmail,
          search: debouncedSearch,
          dateFrom,
          dateTo,
        });

        setLogs(result.items);
        setTotalLogs(result.total);
      } finally {
        setLoading(false);
      }
    }

    void loadLogs();
  }, [category, currentPage, dateFrom, dateTo, debouncedCustomerEmail, debouncedSearch, requestKind, status]);

  useEffect(() => {
    setCurrentPage(1);
  }, [category, dateFrom, dateTo, debouncedCustomerEmail, debouncedSearch, requestKind, status]);

  const summaryItems = useMemo(
    () => [
      { label: 'Total filtrado', value: String(totalLogs) },
      { label: 'Erros na página', value: String(logs.filter((log) => log.status === 'error').length) },
      { label: 'Eventos POST', value: String(logs.filter((log) => log.requestKind === 'POST').length) },
      { label: 'Eventos GET', value: String(logs.filter((log) => log.requestKind === 'GET').length) },
    ],
    [logs, totalLogs],
  );

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 border border-noir/10 bg-white p-5 tablet:grid-cols-2 desktop:grid-cols-[1.1fr_0.8fr_0.8fr_0.8fr_0.9fr_0.9fr_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por ação, caminho, sessão ou mensagem"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <input
          value={customerEmail}
          onChange={(event) => setCustomerEmail(event.target.value)}
          placeholder="Filtrar cliente por email"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <select
          value={requestKind}
          onChange={(event) => setRequestKind(event.target.value as RequestKindFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todos métodos</option>
          <option value="POST">POST</option>
          <option value="GET">GET</option>
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todos status</option>
          <option value="success">Sucesso</option>
          <option value="error">Erro</option>
        </select>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as CategoryFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todas categorias</option>
          <option value="navigation">Navegação</option>
          <option value="checkout">Checkout</option>
          <option value="admin">Admin</option>
          <option value="profile">Perfil</option>
          <option value="newsletter">Newsletter</option>
          <option value="system">Sistema</option>
        </select>
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-2">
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
        </div>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setCustomerEmail('');
            setRequestKind('all');
            setStatus('all');
            setCategory('all');
            setDateFrom('');
            setDateTo('');
          }}
          className="h-11 border border-noir/10 px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          Limpar
        </button>
      </div>

      {loading ? <AdminTableSkeleton rows={10} columns={8} /> : null}
      {!loading ? <AdminSummaryCards items={summaryItems} /> : null}

      {!loading && logs.length === 0 ? (
        <div className="border border-noir/10 bg-white p-8 text-sm text-noir/55">
          Nenhum log encontrado com os filtros atuais.
        </div>
      ) : null}

      {!loading && logs.length > 0 ? (
        <div className="min-w-0 border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Auditoria operacional</p>
              <h2 className="mt-3 font-display text-4xl">Logs</h2>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">{totalLogs} registros</span>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="min-w-[1340px] text-left text-sm">
              <thead className="text-[10px] uppercase tracking-[0.2em] text-noir/42">
                <tr>
                  <th className="pb-3">Data</th>
                  <th className="pb-3">Método</th>
                  <th className="pb-3">Categoria</th>
                  <th className="pb-3">Ação</th>
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Caminho</th>
                  <th className="pb-3">Sessão</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-t border-noir/8 align-top">
                    <td className="py-4 text-xs text-noir/52">
                      {new Date(log.occurredAt).toLocaleString('pt-BR')}
                    </td>
                    <td className="py-4 font-semibold">{log.requestKind}</td>
                    <td className="py-4 uppercase">{log.category}</td>
                    <td className="py-4">
                      <p className="font-semibold">{log.actionName}</p>
                      {log.resource ? <p className="mt-1 text-xs text-noir/48">{log.resource}</p> : null}
                    </td>
                    <td className="py-4">
                      <p>{log.customerName || 'Visitante'}</p>
                      <p className="mt-1 text-xs text-noir/48">{log.customerEmail || '-'}</p>
                    </td>
                    <td className="py-4 text-xs text-noir/58">
                      <p>{log.path || '-'}</p>
                      {log.referrerPath ? <p className="mt-1 text-noir/42">Origem: {log.referrerPath}</p> : null}
                    </td>
                    <td className="py-4 text-xs text-noir/48">
                      <p>{log.sessionId.slice(0, 8)}...</p>
                      <p className="mt-1">{formatDuration(log.durationMs)}</p>
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${
                          log.status === 'success'
                            ? 'bg-[#E8F1E8] text-[#295A2D]'
                            : 'bg-[#FBE7E7] text-[#A12C2C]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-4 text-xs text-noir/58">
                      {log.message || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {!loading ? (
        <AdminPagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalLogs}
          onPageChange={setCurrentPage}
        />
      ) : null}
    </div>
  );
}
