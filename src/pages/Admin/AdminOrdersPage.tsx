import { useEffect, useMemo, useState } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { adminService } from '@/services/adminService';
import { formatCurrency } from '@/utils/formatCurrency';

interface AdminOrderPreview {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    productName: string;
    quantity: number;
    size: string;
  }>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    async function bootstrap() {
      try {
        const data = await adminService.listOrders();
        setOrders(data);
      } finally {
        setLoading(false);
      }
    }

    void bootstrap();
  }, []);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, orders.length]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return orders.slice(start, start + pageSize);
  }, [currentPage, orders]);

  const summaryItems = useMemo(
    () => [
      { label: 'Total de pedidos', value: String(orders.length) },
      { label: 'Pedidos pagos', value: String(orders.filter((order) => order.paymentStatus === 'paid').length) },
      {
        label: 'Pendentes',
        value: String(orders.filter((order) => order.paymentStatus === 'pending').length),
      },
      {
        label: 'Faturado na lista',
        value: formatCurrency(orders.filter((order) => order.paymentStatus === 'paid').reduce((acc, order) => acc + order.totalAmount, 0)),
      },
    ],
    [orders],
  );

  return (
    <>
      {loading ? <AdminTableSkeleton rows={7} columns={6} /> : null}
      {!loading ? <div className="grid gap-6">
      <AdminSummaryCards items={summaryItems} />
      <div className="min-w-0 border border-noir/10 bg-white p-6 tablet:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
            Compras registradas
          </p>
          <h2 className="mt-3 font-display text-4xl">Pedidos</h2>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
          {orders.length} registros
        </span>
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="min-w-[980px] text-left text-sm">
          <thead className="text-[10px] uppercase tracking-[0.2em] text-noir/42">
            <tr>
              <th className="pb-3">Pedido</th>
              <th className="pb-3">Cliente</th>
              <th className="pb-3">Produtos</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Valor</th>
              <th className="pb-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map((order) => (
              <tr key={order.id} className="border-t border-noir/8 align-top">
                <td className="py-4 font-semibold">{order.orderNumber}</td>
                <td className="py-4">
                  <p>{order.customerName}</p>
                  <p className="text-xs text-noir/48">{order.customerEmail}</p>
                </td>
                <td className="py-4 text-xs text-noir/58">
                  {order.items.length
                    ? order.items.map((item) => `${item.productName} x${item.quantity} (${item.size})`).join(', ')
                    : 'Sem itens'}
                </td>
                <td className="py-4 capitalize">
                  {order.status} · {order.paymentStatus}
                </td>
                <td className="py-4 font-semibold">{formatCurrency(order.totalAmount)}</td>
                <td className="py-4 text-xs text-noir/48">
                  {new Date(order.createdAt).toLocaleDateString('pt-BR')}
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
        totalItems={orders.length}
        onPageChange={setCurrentPage}
      />
    </div> : null}
    </>
  );
}
