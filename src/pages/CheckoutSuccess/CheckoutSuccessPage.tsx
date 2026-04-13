import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Container from '@/components/globais/Container';
import CheckoutSuccessSkeleton from '@/components/vendas/CheckoutSuccessSkeleton';
import { orderService } from '@/services/orderService';
import { useCartStore } from '@/stores/useCartStore';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Order } from '@/types/domain';

function translateOrderStatus(status: Order['status']) {
  switch (status) {
    case 'draft':
      return 'Rascunho';
    case 'pending_payment':
      return 'Aguardando pagamento';
    case 'paid':
      return 'Pago';
    case 'cancelled':
      return 'Cancelado';
    case 'refunded':
      return 'Reembolsado';
    default:
      return status;
  }
}

function translatePaymentStatus(status: Order['paymentStatus']) {
  switch (status) {
    case 'pending':
      return 'Pendente';
    case 'paid':
      return 'Pago';
    case 'failed':
      return 'Falhou';
    case 'refunded':
      return 'Reembolsado';
    default:
      return status;
  }
}

export default function CheckoutSuccessPage() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const clearCart = useCartStore((state) => state.clearCart);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  useEffect(() => {
    async function loadOrder() {
      if (!sessionId) {
        setLoading(false);
        return;
      }

      try {
        await orderService.confirmCheckoutSession(sessionId);
      } catch (error) {
        console.error('Falha ao confirmar checkout pelo retorno:', error);
      } finally {
        const currentOrder = await orderService.getOrderByCheckoutSession(sessionId);
        setOrder(currentOrder);
        setLoading(false);
      }
    }

    void loadOrder();
  }, [sessionId]);

  return (
    <section className="section-space">
      <Container className="max-w-3xl">
        <div className="border border-noir/10 bg-white p-8 tablet:p-10">
          <div className="flex h-14 w-14 items-center justify-center bg-noir text-ivory">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">
            Pagamento recebido
          </p>
          <h1 className="mt-4 font-display text-5xl leading-tight">Pedido registrado com sucesso.</h1>
          <p className="mt-4 text-sm leading-7 text-noir/65">
            {loading
              ? 'Estamos atualizando o status final do seu pedido.'
              : order
                ? `Pedido ${order.orderNumber} no valor de ${formatCurrency(order.totalAmount)}.`
                : 'O pagamento foi enviado para confirmação. Em instantes o histórico será atualizado na sua conta.'}
          </p>

          {loading ? <CheckoutSuccessSkeleton /> : null}

          {order ? (
            <div className="mt-8 grid gap-0 border border-noir/10 bg-[#efe8df] tablet:grid-cols-3">
              <div className="border-b border-noir/10 p-6 tablet:border-b-0 tablet:border-r">
                <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">Status</p>
                <p className="mt-2 font-semibold">{translateOrderStatus(order.status)}</p>
              </div>
              <div className="border-b border-noir/10 p-6 tablet:border-b-0 tablet:border-r">
                <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">Pagamento</p>
                <p className="mt-2 font-semibold">{translatePaymentStatus(order.paymentStatus)}</p>
              </div>
              <div className="p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">Itens</p>
                <div className="mt-2 space-y-1">
                  {order.items.map((item) => (
                    <p key={item.id} className="font-semibold">
                      {item.productName} ({item.quantity})
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/minha-conta"
              className="inline-flex h-12 items-center justify-center bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.24em] text-ivory"
            >
              Ver meus pedidos
            </Link>
            <Link
              to="/produtos"
              className="inline-flex h-12 items-center justify-center border border-noir px-6 text-[11px] font-bold uppercase tracking-[0.24em] text-noir"
            >
              Continuar comprando
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
