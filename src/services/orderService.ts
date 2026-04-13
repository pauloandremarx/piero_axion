import type {
  CheckoutFormValues,
  CheckoutSessionResponse,
  Order,
  OrderItem,
} from '@/types/domain';
import type { CartItem } from '@/types/domain';
import { activityLogger } from './activityLogger';
import { supabase } from './apiClient';

interface DbOrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string;
  product_image_url: string;
  sku: string;
  size: string;
  unit_price: number | string;
  quantity: number;
}

interface DbOrderRecord {
  id: string;
  order_number: string;
  user_id: string;
  status: Order['status'];
  payment_status: Order['paymentStatus'];
  subtotal: number | string;
  shipping_amount: number | string;
  total_amount: number | string;
  currency: string;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  customer_snapshot: Order['customerSnapshot'];
  shipping_address: Order['shippingAddress'];
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  order_items?: DbOrderItemRecord[];
}

function normalizeOrderItem(record: DbOrderItemRecord): OrderItem {
  return {
    id: record.id,
    orderId: record.order_id,
    productId: record.product_id,
    productName: record.product_name,
    productSlug: record.product_slug,
    productImageUrl: record.product_image_url,
    sku: record.sku,
    size: record.size,
    unitPrice: Number(record.unit_price),
    quantity: record.quantity,
    lineTotal: Number(record.unit_price) * record.quantity,
  };
}

function normalizeOrder(record: DbOrderRecord): Order {
  return {
    id: record.id,
    orderNumber: record.order_number,
    userId: record.user_id,
    status: record.status,
    paymentStatus: record.payment_status,
    subtotal: Number(record.subtotal),
    shippingAmount: Number(record.shipping_amount),
    totalAmount: Number(record.total_amount),
    currency: record.currency,
    stripeCheckoutSessionId: record.stripe_checkout_session_id,
    stripePaymentIntentId: record.stripe_payment_intent_id,
    customerSnapshot: record.customer_snapshot,
    shippingAddress: record.shipping_address,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    paidAt: record.paid_at,
    items: (record.order_items ?? []).map(normalizeOrderItem),
  };
}

async function unwrapFunctionError(error: unknown): Promise<never> {
  if (
    error &&
    typeof error === 'object' &&
    'context' in error &&
    error.context instanceof Response
  ) {
    const fallbackMessage = 'Falha ao executar operação remota.';
    let message = fallbackMessage;

    try {
      const payload = await error.context.clone().json() as { error?: string; message?: string };
      message = payload.error || payload.message || fallbackMessage;
    } catch {
      try {
        const rawText = await error.context.clone().text();
        message = rawText || fallbackMessage;
      } catch {
        message = fallbackMessage;
      }
    }

    throw new Error(message);
  }

  if (error instanceof Error) {
    throw error;
  }

  throw new Error('Falha ao executar operação remota.');
}

async function invokeEdgeFunction<T>(name: string, payload: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, {
    body: payload,
  });

  if (error) {
    await unwrapFunctionError(error);
  }

  return data as T;
}

export const orderService = {
  async createCheckoutSession(
    items: CartItem[],
    checkoutForm: CheckoutFormValues,
  ): Promise<CheckoutSessionResponse> {
    return activityLogger.trackPostOperation(
      {
        category: 'checkout',
        actionName: 'create_checkout_session',
        resource: 'create-stripe-checkout-public',
        path: '/checkout',
        customerEmail: checkoutForm.email,
        customerName: checkoutForm.fullName,
        metadata: {
          itemCount: items.length,
          cartQuantity: items.reduce((total, item) => total + item.quantity, 0),
        },
      },
      async () => {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error('Sua sessão expirou. Entre novamente para continuar.');
        }

        return await invokeEdgeFunction<CheckoutSessionResponse>('create-stripe-checkout-public', {
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
          })),
          checkoutForm,
          successUrl: `${window.location.origin}/checkout/sucesso`,
          cancelUrl: `${window.location.origin}/checkout/cancelado`,
          accessToken: session.access_token,
          clientSessionId: activityLogger.getSessionId(),
          visitorId: activityLogger.getVisitorId(),
        });
      },
    );
  },

  async getMyOrders(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, order_number, user_id, status, payment_status, subtotal, shipping_amount, total_amount, currency, stripe_checkout_session_id, stripe_payment_intent_id, customer_snapshot, shipping_address, created_at, updated_at, paid_at, order_items(id, order_id, product_id, product_name, product_slug, product_image_url, sku, size, unit_price, quantity)',
      )
      .order('created_at', { ascending: false });

    if (error) {
      await unwrapFunctionError(error);
    }

    return (data as DbOrderRecord[]).map(normalizeOrder);
  },

  async getOrderByCheckoutSession(sessionId: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, order_number, user_id, status, payment_status, subtotal, shipping_amount, total_amount, currency, stripe_checkout_session_id, stripe_payment_intent_id, customer_snapshot, shipping_address, created_at, updated_at, paid_at, order_items(id, order_id, product_id, product_name, product_slug, product_image_url, sku, size, unit_price, quantity)',
      )
      .eq('stripe_checkout_session_id', sessionId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return normalizeOrder(data as DbOrderRecord);
  },

  async getLatestOrder(): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, order_number, user_id, status, payment_status, subtotal, shipping_amount, total_amount, currency, stripe_checkout_session_id, stripe_payment_intent_id, customer_snapshot, shipping_address, created_at, updated_at, paid_at, order_items(id, order_id, product_id, product_name, product_slug, product_image_url, sku, size, unit_price, quantity)',
      )
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return normalizeOrder(data as DbOrderRecord);
  },

  async confirmCheckoutSession(sessionId: string): Promise<{
    orderId: string;
    sessionId: string;
    status: string;
    paymentStatus: string;
  }> {
    return activityLogger.trackPostOperation(
      {
        category: 'checkout',
        actionName: 'confirm_checkout_session',
        resource: 'confirm-stripe-checkout-public',
        path: '/checkout/sucesso',
        metadata: {
          sessionId,
        },
      },
      async () => {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error('Sua sessão expirou. Entre novamente para continuar.');
        }

        return await invokeEdgeFunction<{
          orderId: string;
          sessionId: string;
          status: string;
          paymentStatus: string;
        }>('confirm-stripe-checkout-public', {
          sessionId,
          accessToken: session.access_token,
          clientSessionId: activityLogger.getSessionId(),
          visitorId: activityLogger.getVisitorId(),
        });
      },
    );
  },
};
