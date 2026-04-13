import Stripe from 'npm:stripe@14.25.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import { writeServerActivityLog } from '../_shared/activity-log.ts';
import { getAuthenticatedUser, resolveAccessToken } from '../_shared/auth.ts';
import { corsHeaders } from '../_shared/cors.ts';

interface CheckoutItemPayload {
  productId: string;
  quantity: number;
  size: string;
}

interface CheckoutFormPayload {
  fullName: string;
  email: string;
  cpf: string;
  phone: string;
  street: string;
  number: string;
  complement: string;
  observation?: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
}

interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  stock: number;
  sku: string;
  active: boolean;
}

const SHIPPING_THRESHOLD = 2000;
const SHIPPING_PRICE = 90;

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const requestClone = request.clone();

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey || !stripeSecretKey) {
      throw new Error('Variáveis de ambiente obrigatórias não configuradas.');
    }

    const body = await request.json() as {
      items: CheckoutItemPayload[];
      checkoutForm: CheckoutFormPayload;
      successUrl: string;
      cancelUrl: string;
      accessToken?: string;
      clientSessionId?: string;
      visitorId?: string;
    };
    const startedAt = Date.now();
    const clientSessionId = body.clientSessionId?.trim() || `server-checkout-${Date.now()}`;
    const visitorId = body.visitorId?.trim() || clientSessionId;

    const token = resolveAccessToken(request, body.accessToken);

    if (!token) {
      return new Response(JSON.stringify({ error: 'Usuário não autenticado.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const user = await getAuthenticatedUser(supabaseUrl, supabaseAnonKey, token);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Sessão inválida.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!body.items?.length) {
      return new Response(JSON.stringify({ error: 'Carrinho vazio.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-04-10' });
    const uniqueProductIds = [...new Set(body.items.map((item) => item.productId))];

    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, slug, price, image_url, stock, sku, active')
      .in('id', uniqueProductIds);

    if (productsError) {
      throw productsError;
    }

    const productsById = new Map((products as ProductRecord[]).map((product) => [product.id, product]));

    const orderItems = body.items.map((item) => {
      if (!item.productId?.trim()) {
        throw new Error('Produto inválido no carrinho.');
      }

      if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
        throw new Error('Quantidade inválida no carrinho.');
      }

      const product = productsById.get(item.productId);

      if (!product || !product.active) {
        throw new Error('Um dos produtos não está mais disponível.');
      }

      if (item.quantity > product.stock) {
        throw new Error(`Estoque insuficiente para ${product.name}.`);
      }

      return {
        product,
        quantity: item.quantity,
        size: item.size?.trim() || 'Único',
        lineTotal: Number(product.price) * item.quantity,
      };
    });

    const subtotal = orderItems.reduce((total, item) => total + item.lineTotal, 0);
    const shippingAmount = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;
    const totalAmount = subtotal + shippingAmount;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'pending_payment',
        payment_status: 'pending',
        subtotal,
        shipping_amount: shippingAmount,
        total_amount: totalAmount,
        customer_snapshot: {
          fullName: body.checkoutForm.fullName,
          email: body.checkoutForm.email,
          cpf: body.checkoutForm.cpf,
          phone: body.checkoutForm.phone,
        },
        shipping_address: {
          recipient: body.checkoutForm.fullName,
          street: body.checkoutForm.street,
          number: body.checkoutForm.number,
          complement: body.checkoutForm.complement,
          observation: body.checkoutForm.observation ?? '',
          district: body.checkoutForm.district,
          city: body.checkoutForm.city,
          state: body.checkoutForm.state,
          postalCode: body.checkoutForm.postalCode,
        },
      })
      .select('id, order_number')
      .single();

    if (orderError || !order) {
      throw orderError ?? new Error('Não foi possível criar o pedido.');
    }

    const { error: itemsError } = await supabase.from('order_items').insert(
      orderItems.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        product_slug: item.product.slug,
        product_image_url: item.product.image_url ?? '',
        sku: item.product.sku,
        size: item.size,
        unit_price: item.product.price,
        quantity: item.quantity,
      })),
    );

    if (itemsError) {
      throw itemsError;
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      success_url: `${body.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: body.cancelUrl,
      customer_email: body.checkoutForm.email || user.email,
      metadata: {
        order_id: order.id,
        user_id: user.id,
        order_number: order.order_number,
      },
      line_items: [
        ...orderItems.map((item) => ({
          quantity: item.quantity,
          price_data: {
            currency: 'brl',
            unit_amount: Math.round(Number(item.product.price) * 100),
            product_data: {
              name: item.product.name,
              images: item.product.image_url ? [item.product.image_url] : [],
              metadata: {
                product_id: item.product.id,
                sku: item.product.sku,
                size: item.size,
              },
            },
          },
        })),
        ...(shippingAmount > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: 'brl',
                  unit_amount: Math.round(shippingAmount * 100),
                  product_data: {
                    name: 'Frete premium',
                  },
                },
              },
            ]
          : []),
      ],
    });

    const { error: updateOrderError } = await supabase
      .from('orders')
      .update({
        stripe_checkout_session_id: session.id,
      })
      .eq('id', order.id);

    if (updateOrderError) {
      throw updateOrderError;
    }

    await writeServerActivityLog({
      requestKind: 'POST',
      category: 'checkout',
      actionName: 'create_checkout_session_server',
      status: 'success',
      sessionId: clientSessionId,
      visitorId,
      path: '/checkout',
      resource: 'create-stripe-checkout-public',
      durationMs: Date.now() - startedAt,
      userId: user.id,
      customerEmail: body.checkoutForm.email || user.email,
      customerName: body.checkoutForm.fullName,
      orderId: order.id,
      metadata: {
        checkoutSessionId: session.id,
        orderNumber: order.order_number,
        itemCount: body.items.length,
        shippingAmount,
        totalAmount,
      },
    });

    return new Response(
      JSON.stringify({
        orderId: order.id,
        orderNumber: order.order_number,
        checkoutSessionId: session.id,
        checkoutUrl: session.url,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    let clientSessionId = `server-checkout-${Date.now()}`;
    let visitorId = clientSessionId;

    try {
      const body = await requestClone.json() as { clientSessionId?: string; visitorId?: string };
      clientSessionId = body.clientSessionId?.trim() || clientSessionId;
      visitorId = body.visitorId?.trim() || visitorId;
    } catch {
      // Ignore invalid body in error path.
    }

    await writeServerActivityLog({
      requestKind: 'POST',
      category: 'checkout',
      actionName: 'create_checkout_session_server',
      status: 'error',
      sessionId: clientSessionId,
      visitorId,
      path: '/checkout',
      resource: 'create-stripe-checkout-public',
      message: error instanceof Error ? error.message : 'Falha ao iniciar checkout.',
      metadata: {
        source: 'edge-function',
      },
    });

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Falha ao iniciar checkout.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
