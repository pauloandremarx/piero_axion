import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import { getAuthenticatedUser, resolveAccessToken } from '../_shared/auth.ts';
import { corsHeaders } from '../_shared/cors.ts';

function resolveIpAddress(request: Request) {
  const directHeaders = [
    'cf-connecting-ip',
    'x-real-ip',
    'x-forwarded-for',
    'fly-client-ip',
  ];

  for (const header of directHeaders) {
    const value = request.headers.get(header)?.trim();

    if (!value) {
      continue;
    }

    if (header === 'x-forwarded-for') {
      return value.split(',')[0]?.trim() || null;
    }

    return value;
  }

  return null;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      throw new Error('Variáveis de ambiente obrigatórias não configuradas.');
    }

    const body = await request.json() as {
      visitorId?: string;
      sessionId?: string;
      accessToken?: string;
    };

    const visitorId = body.visitorId?.trim();
    const sessionId = body.sessionId?.trim();
    const token = resolveAccessToken(request, body.accessToken);

    if (!token) {
      return new Response(JSON.stringify({ error: 'Usuário não autenticado.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!visitorId || !sessionId) {
      return new Response(JSON.stringify({ error: 'visitorId e sessionId são obrigatórios.' }), {
        status: 400,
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
    const ipAddress = resolveIpAddress(request);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    const customerEmail = profile?.email ?? user.email ?? null;
    const customerName = profile?.full_name ?? null;

    const { error: updateError } = await supabase
      .from('activity_logs')
      .update({
        user_id: user.id,
        customer_email: customerEmail,
        customer_name: customerName,
        ip_address: ipAddress,
      })
      .eq('visitor_id', visitorId)
      .eq('session_id', sessionId)
      .is('user_id', null);

    if (updateError) {
      throw updateError;
    }

    return new Response(
      JSON.stringify({
        ok: true,
        visitorId,
        sessionId,
        userId: user.id,
        customerEmail,
        customerName,
        ipAddress,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Falha ao vincular identidade da jornada.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
