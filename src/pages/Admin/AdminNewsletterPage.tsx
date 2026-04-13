import { useEffect, useMemo, useState } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { adminService } from '@/services/adminService';
import type { NewsletterSubscriber } from '@/types/domain';

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    async function bootstrap() {
      try {
        const data = await adminService.listNewsletterSubscribers();
        setSubscribers(data);
      } finally {
        setLoading(false);
      }
    }

    void bootstrap();
  }, []);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(subscribers.length / pageSize));
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, subscribers.length]);

  const paginatedSubscribers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return subscribers.slice(start, start + pageSize);
  }, [currentPage, subscribers]);

  const summaryItems = useMemo(
    () => [
      { label: 'Total de leads', value: String(subscribers.length) },
      { label: 'Origem site', value: String(subscribers.filter((item) => item.source === 'site').length) },
      { label: 'Origem seed', value: String(subscribers.filter((item) => item.source === 'seed').length) },
      {
        label: 'Entradas recentes',
        value: String(
          subscribers.filter((item) => Date.now() - new Date(item.createdAt).getTime() <= 7 * 24 * 60 * 60 * 1000).length,
        ),
      },
    ],
    [subscribers],
  );

  return (
    <>
      {loading ? <AdminTableSkeleton rows={6} columns={4} /> : null}
      {!loading ? <div className="grid gap-6">
      <AdminSummaryCards items={summaryItems} />
      <div className="min-w-0 border border-noir/10 bg-white p-6 tablet:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
            Base de leads
          </p>
          <h2 className="mt-3 font-display text-4xl">Newsletter</h2>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
          {subscribers.length} registros
        </span>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="min-w-[720px] text-left text-sm">
          <thead className="text-[10px] uppercase tracking-[0.2em] text-noir/42">
            <tr>
              <th className="pb-3">Email</th>
              <th className="pb-3">Nome</th>
              <th className="pb-3">Origem</th>
              <th className="pb-3">Cadastro</th>
            </tr>
          </thead>
          <tbody>
            {paginatedSubscribers.map((subscriber) => (
              <tr key={subscriber.id} className="border-t border-noir/8">
                <td className="py-4 break-all font-semibold">{subscriber.email}</td>
                <td className="py-4">{subscriber.fullName || '-'}</td>
                <td className="py-4 uppercase">{subscriber.source}</td>
                <td className="py-4 text-xs text-noir/48">
                  {new Date(subscriber.createdAt).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      <AdminPagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={subscribers.length}
        onPageChange={setCurrentPage}
      />
    </div> : null}
    </>
  );
}
