import { createClient } from 'npm:@supabase/supabase-js@2.49.8';

interface ServerActivityLogInput {
  requestKind: 'GET' | 'POST';
  category: 'navigation' | 'checkout' | 'admin' | 'profile' | 'newsletter' | 'system';
  actionName: string;
  status: 'success' | 'error';
  sessionId: string;
  visitorId: string;
  path?: string | null;
  resource?: string | null;
  message?: string | null;
  durationMs?: number | null;
  userId?: string | null;
  customerEmail?: string | null;
  customerName?: string | null;
  orderId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function writeServerActivityLog(input: ServerActivityLogInput) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    await supabase.from('activity_logs').insert({
      request_kind: input.requestKind,
      category: input.category,
      action_name: input.actionName,
      status: input.status,
      session_id: input.sessionId,
      visitor_id: input.visitorId,
      path: input.path ?? null,
      resource: input.resource ?? null,
      message: input.message ?? null,
      duration_ms: input.durationMs ?? null,
      user_id: input.userId ?? null,
      customer_email: input.customerEmail ?? null,
      customer_name: input.customerName ?? null,
      order_id: input.orderId ?? null,
      metadata: input.metadata ?? {},
    });
  } catch (error) {
    console.error('Falha ao salvar activity log no servidor:', error);
  }
}
