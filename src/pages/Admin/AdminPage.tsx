import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminMetricSkeletons, AdminPanelSkeleton } from '@/components/admin/AdminSkeletons';
import { adminService } from '@/services/adminService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { DashboardSummary, SalesByPeriodPoint, TopSellingProduct } from '@/types/domain';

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

const emptySummary: DashboardSummary = {
  totalSales: 0,
  totalOrders: 0,
  averageTicket: 0,
  registeredUsers: 0,
  totalProducts: 0,
  lowStockProducts: 0,
  newsletterLeads: 0,
};

const salesBarWidthByStep: Record<number, string> = {
  0: 'w-0',
  4: 'w-[4%]',
  8: 'w-[8%]',
  12: 'w-[12%]',
  16: 'w-[16%]',
  20: 'w-[20%]',
  24: 'w-[24%]',
  28: 'w-[28%]',
  32: 'w-[32%]',
  36: 'w-[36%]',
  40: 'w-[40%]',
  44: 'w-[44%]',
  48: 'w-[48%]',
  52: 'w-[52%]',
  56: 'w-[56%]',
  60: 'w-[60%]',
  64: 'w-[64%]',
  68: 'w-[68%]',
  72: 'w-[72%]',
  76: 'w-[76%]',
  80: 'w-[80%]',
  84: 'w-[84%]',
  88: 'w-[88%]',
  92: 'w-[92%]',
  96: 'w-[96%]',
  100: 'w-full',
};

function getSalesBarWidthClass(salesValue: number, maxSalesValue: number) {
  if (salesValue <= 0 || maxSalesValue <= 0) {
    return salesBarWidthByStep[0];
  }

  const normalizedWidth = Math.max((salesValue / maxSalesValue) * 100, 4);
  const steppedWidth = Math.min(100, Math.ceil(normalizedWidth / 4) * 4);

  return salesBarWidthByStep[steppedWidth] ?? 'w-full';
}

export default function AdminPage() {
  const [summary, setSummary] = useState<DashboardSummary>(emptySummary);
  const [sales, setSales] = useState<SalesByPeriodPoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopSellingProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrderPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [summaryData, salesData, topProductsData, ordersData] = await Promise.all([
          adminService.getSummary(),
          adminService.getSalesByPeriod(30),
          adminService.getTopProducts(8),
          adminService.listOrders(),
        ]);

        setSummary(summaryData);
        setSales(salesData);
        setTopProducts(topProductsData);
        setOrders(ordersData);
      } finally {
        setLoading(false);
      }
    }

    void bootstrap();
  }, []);

  const maxSales = Math.max(...sales.map((item) => item.sales), 1);
  const recentSales = useMemo(
    () => orders.filter((order) => order.paymentStatus === 'paid').slice(0, 5),
    [orders],
  );

  return (
    <div className="grid gap-6">
      {loading ? (
        <>
          <AdminMetricSkeletons />
          <div className="grid gap-6 desktop:grid-cols-[1.1fr_0.9fr]">
            <AdminPanelSkeleton />
            <AdminPanelSkeleton />
          </div>
          <div className="grid gap-6 desktop:grid-cols-2">
            <AdminPanelSkeleton />
            <AdminPanelSkeleton />
          </div>
        </>
      ) : null}

      {!loading ? <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {[
          ['Total de vendas', formatCurrency(summary.totalSales)],
          ['Total faturado', formatCurrency(summary.totalSales)],
          ['Quantidade de pedidos', String(summary.totalOrders)],
          ['Ticket médio', formatCurrency(summary.averageTicket)],
          ['Total de usuários', String(summary.registeredUsers)],
          ['Total de produtos', String(summary.totalProducts)],
          ['Leads newsletter', String(summary.newsletterLeads)],
          ['Baixo estoque', String(summary.lowStockProducts)],
        ].map(([label, value]) => (
          <div key={label} className="border border-noir/10 bg-white p-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">{label}</p>
            <p className="mt-4 font-display text-4xl">{value}</p>
          </div>
        ))}
      </div> : null}

      {!loading ? <div className="grid gap-6 desktop:grid-cols-[1.1fr_0.9fr]">
        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Vendas por período</h2>
            <span className="text-[10px] font-bold uppercase tracking-widest text-noir/40">
              Últimos 30 dias
            </span>
          </div>
          <div className="mt-8 grid gap-4">
            {sales.map((item) => (
              <div key={item.period} className="grid gap-2">
                <div className="flex items-center justify-between text-xs text-noir/55">
                  <span>{new Date(item.period).toLocaleDateString('pt-BR')}</span>
                  <span>
                    {formatCurrency(item.sales)} · {item.orders} pedido(s)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden bg-noir/5">
                  <div className={`h-full bg-tobacco ${getSalesBarWidthClass(item.sales, maxSales)}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl">Vendas recentes</h2>
            <Link to="/admin/pedidos" className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/46">
              Ver pedidos
            </Link>
          </div>
          <div className="mt-8 space-y-4">
            {recentSales.length ? (
              recentSales.map((order) => (
                <div key={order.id} className="border border-noir/8 bg-[#efe8df] p-4">
                  <p className="font-semibold">{order.customerName}</p>
                  <p className="mt-2 text-sm text-noir/55">
                    {order.orderNumber} · {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-noir/55">Nenhuma venda recente.</p>
            )}
          </div>
        </div>
      </div> : null}

      {!loading ? <div className="grid gap-6 desktop:grid-cols-2">
        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
                Gestão de catálogo
              </p>
              <h2 className="mt-3 font-display text-3xl">Produtos</h2>
            </div>
            <Link to="/admin/produtos" className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/46">
              Abrir tela
            </Link>
          </div>
          <p className="mt-6 max-w-xl text-sm leading-7 text-noir/58">
            A gestão de produtos fica separada em listagem por cards, cadastro e edição dedicados.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/admin/produtos"
              className="inline-flex h-11 items-center justify-center border border-noir/10 px-5 text-[11px] font-bold uppercase tracking-[0.22em] text-noir"
            >
              Ver produtos
            </Link>
            <Link
              to="/admin/produtos/novo"
              className="inline-flex h-11 items-center justify-center bg-noir px-5 text-[11px] font-bold uppercase tracking-[0.22em] text-ivory"
            >
              Cadastrar produto
            </Link>
          </div>
        </div>

        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Pedidos recentes</h2>
            <span className="text-[10px] font-bold uppercase tracking-widest text-noir/40">
              {orders.length} registros
            </span>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-widest text-noir/40">
                <tr>
                  <th className="pb-3">Pedido</th>
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="border-t border-noir/5">
                    <td className="py-4">
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-xs text-noir/45">
                        {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </td>
                    <td className="py-4">
                      <p>{order.customerName}</p>
                      <p className="text-xs text-noir/45">{order.customerEmail}</p>
                    </td>
                    <td className="py-4 capitalize">
                      {order.status} · {order.paymentStatus}
                    </td>
                    <td className="py-4 font-semibold">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div> : null}

      {!loading ? <div className="grid gap-6 desktop:grid-cols-2">
        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <h2 className="font-display text-3xl">Produtos mais vendidos</h2>
          <div className="mt-8 space-y-4">
            {topProducts.map((product) => (
              <div key={product.productName} className="border border-noir/8 bg-[#efe8df] p-4">
                <p className="font-semibold">{product.productName}</p>
                <p className="mt-2 text-sm text-noir/55">
                  {product.quantitySold} unidade(s) · {formatCurrency(product.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Atalhos administrativos</h2>
          </div>
          <div className="mt-6 grid gap-3">
            {[
              ['/admin/pedidos', 'Pedidos e compras'],
              ['/admin/clientes', 'Clientes cadastrados'],
              ['/admin/newsletter', 'Newsletter e leads'],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="flex min-h-[64px] items-center justify-between border border-noir/10 px-4 text-[11px] font-bold uppercase tracking-[0.2em] text-noir transition hover:bg-noir hover:text-ivory"
              >
                <span>{label}</span>
                <span>abrir</span>
              </Link>
            ))}
          </div>
        </div>
      </div> : null}
    </div>
  );
}
