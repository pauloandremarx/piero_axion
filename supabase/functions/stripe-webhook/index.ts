import Stripe from 'npm:stripe@14.25.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import { writeServerActivityLog } from '../_shared/activity-log.ts';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';

    if (!supabaseUrl || !supabaseServiceRoleKey || !stripeSecretKey || !stripeWebhookSecret) {
      throw new Error('Variáveis de ambiente obrigatórias não configuradas.');
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-04-10' });
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return new Response('Missing stripe-signature header', { status: 400 });
    }

    const payload = await request.text();
    const event = await stripe.webhooks.constructEventAsync(payload, signature, stripeWebhookSecret);
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.order_id;

      if (!orderId) {
        throw new Error('order_id ausente no metadata da sessão.');
      }

      const { error } = await supabase.rpc('mark_order_paid', {
        order_id: orderId,
        checkout_session_id: session.id,
        payment_intent_id: typeof session.payment_intent === 'string' ? session.payment_intent : null,
        payment_payload: session as unknown as Record<string, unknown>,
      });

      if (error) {
        throw error;
      }

      await writeServerActivityLog({
        requestKind: 'POST',
        category: 'checkout',
        actionName: 'stripe_webhook_completed',
        status: 'success',
        sessionId: session.metadata?.user_id || session.id,
        visitorId: session.metadata?.user_id || session.id,
        path: '/checkout/sucesso',
        resource: 'stripe-webhook',
        userId: session.metadata?.user_id ?? null,
        orderId,
        metadata: {
          stripeSessionId: session.id,
          eventType: event.type,
        },
      });
    }

    if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.order_id;

      if (orderId) {
        const { error } = await supabase.rpc('mark_order_payment_failed', {
          order_id: orderId,
          checkout_session_id: session.id,
          payment_payload: session as unknown as Record<string, unknown>,
        });

        if (error) {
          throw error;
        }

        await writeServerActivityLog({
          requestKind: 'POST',
          category: 'checkout',
          actionName: 'stripe_webhook_failed',
          status: 'error',
          sessionId: session.metadata?.user_id || session.id,
          visitorId: session.metadata?.user_id || session.id,
          path: '/checkout/cancelado',
          resource: 'stripe-webhook',
          userId: session.metadata?.user_id ?? null,
          orderId,
          message: `Evento Stripe ${event.type}`,
          metadata: {
            stripeSessionId: session.id,
            eventType: event.type,
          },
        });
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const fallbackWebhookId = `stripe-webhook-${Date.now()}`;

    await writeServerActivityLog({
      requestKind: 'POST',
      category: 'checkout',
      actionName: 'stripe_webhook_processing',
      status: 'error',
      sessionId: fallbackWebhookId,
      visitorId: fallbackWebhookId,
      resource: 'stripe-webhook',
      message: error instanceof Error ? error.message : 'Webhook inválido.',
      metadata: {
        source: 'webhook',
      },
    });

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Webhook inválido.',
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
