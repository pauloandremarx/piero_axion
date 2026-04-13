import Stripe from 'npm:stripe@14.25.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import { writeServerActivityLog } from '../_shared/activity-log.ts';
import { getAuthenticatedUser, resolveAccessToken } from '../_shared/auth.ts';
import { corsHeaders } from '../_shared/cors.ts';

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
      sessionId?: string;
      accessToken?: string;
      clientSessionId?: string;
      visitorId?: string;
    };
    const sessionId = body.sessionId?.trim();
    const token = resolveAccessToken(request, body.accessToken);
    const startedAt = Date.now();
    const clientSessionId = body.clientSessionId?.trim() || `server-confirm-${Date.now()}`;
    const visitorId = body.visitorId?.trim() || clientSessionId;

    if (!sessionId) {
      return new Response(JSON.stringify({ error: 'sessionId é obrigatório.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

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

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-04-10' });
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent'],
    });

    const orderId = session.metadata?.order_id;
    const sessionUserId = session.metadata?.user_id;

    if (!orderId || !sessionUserId || sessionUserId !== user.id) {
      return new Response(JSON.stringify({ error: 'Sessão não corresponde ao usuário autenticado.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (session.payment_status === 'paid') {
      const { error } = await supabase.rpc('mark_order_paid', {
        order_id: orderId,
        checkout_session_id: session.id,
        payment_intent_id: typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id ?? null,
        payment_payload: session as unknown as Record<string, unknown>,
      });

      if (error) {
        throw error;
      }
    } else if (session.status === 'expired') {
      const { error } = await supabase.rpc('mark_order_payment_failed', {
        order_id: orderId,
        checkout_session_id: session.id,
        payment_payload: session as unknown as Record<string, unknown>,
      });

      if (error) {
        throw error;
      }
    }

    await writeServerActivityLog({
      requestKind: 'POST',
      category: 'checkout',
      actionName: 'confirm_checkout_session_server',
      status: 'success',
      sessionId: clientSessionId,
      visitorId,
      path: '/checkout/sucesso',
      resource: 'confirm-stripe-checkout-public',
      durationMs: Date.now() - startedAt,
      userId: user.id,
      orderId,
      metadata: {
        stripeSessionId: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
      },
    });

    return new Response(
      JSON.stringify({
        orderId,
        sessionId: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    let clientSessionId = `server-confirm-${Date.now()}`;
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
      actionName: 'confirm_checkout_session_server',
      status: 'error',
      sessionId: clientSessionId,
      visitorId,
      path: '/checkout/sucesso',
      resource: 'confirm-stripe-checkout-public',
      message: error instanceof Error ? error.message : 'Falha ao confirmar checkout.',
      metadata: {
        source: 'edge-function',
      },
    });

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Falha ao confirmar checkout.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
