import type { ActivityLog, ActivityLogCategory, ActivityLogRequestKind, ActivityLogStatus } from '@/types/domain';
import { useAuthStore } from '@/stores/useAuthStore';
import { supabase } from './apiClient';

const VISITOR_ID_KEY = 'piero-axiom-visitor-id';
const SESSION_ID_KEY = 'piero-axiom-session-id';
const AUTH_SUBJECT_KEY = 'piero-axiom-auth-subject';
const CLAIMED_SESSION_KEY = 'piero-axiom-claimed-session-subject';

interface ActivityLogRecord {
  id: string;
  request_kind: ActivityLogRequestKind;
  category: ActivityLogCategory;
  action_name: string;
  status: ActivityLogStatus;
  path: string | null;
  referrer_path: string | null;
  resource: string | null;
  message: string | null;
  duration_ms: number | null;
  session_id: string;
  visitor_id: string;
  user_id: string | null;
  customer_email: string | null;
  customer_name: string | null;
  order_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown> | null;
  occurred_at: string;
  created_at: string;
}

export interface ActivityLogInput {
  requestKind: ActivityLogRequestKind;
  category: ActivityLogCategory;
  actionName: string;
  status: ActivityLogStatus;
  path?: string | null;
  referrerPath?: string | null;
  resource?: string | null;
  message?: string | null;
  durationMs?: number | null;
  userId?: string | null;
  customerEmail?: string | null;
  customerName?: string | null;
  orderId?: string | null;
  metadata?: Record<string, unknown>;
  occurredAt?: string;
}

export interface LoggedOperationOptions {
  category: ActivityLogCategory;
  actionName: string;
  resource?: string | null;
  path?: string | null;
  customerEmail?: string | null;
  customerName?: string | null;
  orderId?: string | null;
  metadata?: Record<string, unknown>;
}

function createIdentifier() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getStorageItem(storage: Storage | undefined, key: string) {
  if (!storage) {
    return null;
  }

  const existingValue = storage.getItem(key);

  if (existingValue) {
    return existingValue;
  }

  const nextValue = createIdentifier();
  storage.setItem(key, nextValue);
  return nextValue;
}

function getCurrentAuthSubject() {
  const { userId } = useAuthStore.getState();
  return userId ?? 'guest';
}

function syncTrackingIdentity() {
  if (typeof window === 'undefined') {
    return;
  }

  const currentAuthSubject = getCurrentAuthSubject();
  const previousAuthSubject = window.localStorage.getItem(AUTH_SUBJECT_KEY);

  if (!previousAuthSubject) {
    window.localStorage.setItem(AUTH_SUBJECT_KEY, currentAuthSubject);
    return;
  }

  if (previousAuthSubject === currentAuthSubject) {
    return;
  }

  const previousWasGuest = previousAuthSubject === 'guest';
  const currentIsGuest = currentAuthSubject === 'guest';
  const shouldRotateIdentity = !previousWasGuest || currentIsGuest;

  if (shouldRotateIdentity) {
    window.localStorage.setItem(VISITOR_ID_KEY, createIdentifier());
    window.sessionStorage.setItem(SESSION_ID_KEY, createIdentifier());
    window.sessionStorage.removeItem(CLAIMED_SESSION_KEY);
  }

  window.localStorage.setItem(AUTH_SUBJECT_KEY, currentAuthSubject);
}

function getVisitorId() {
  if (typeof window === 'undefined') {
    return 'server-visitor';
  }

  syncTrackingIdentity();
  return getStorageItem(window.localStorage, VISITOR_ID_KEY) ?? 'unknown-visitor';
}

function getSessionId() {
  if (typeof window === 'undefined') {
    return 'server-session';
  }

  syncTrackingIdentity();
  return getStorageItem(window.sessionStorage, SESSION_ID_KEY) ?? 'unknown-session';
}

function normalizeActivityLog(record: ActivityLogRecord): ActivityLog {
  return {
    id: record.id,
    requestKind: record.request_kind,
    category: record.category,
    actionName: record.action_name,
    status: record.status,
    path: record.path,
    referrerPath: record.referrer_path,
    resource: record.resource,
    message: record.message,
    durationMs: record.duration_ms,
    sessionId: record.session_id,
    visitorId: record.visitor_id,
    userId: record.user_id,
    customerEmail: record.customer_email,
    customerName: record.customer_name,
    orderId: record.order_id,
    ipAddress: record.ip_address,
    metadata: record.metadata ?? {},
    occurredAt: record.occurred_at,
    createdAt: record.created_at,
  };
}

async function insertLog(input: ActivityLogInput): Promise<ActivityLog> {
  const profile = useAuthStore.getState().profile;

  const { data, error } = await supabase
    .from('activity_logs')
    .insert({
      request_kind: input.requestKind,
      category: input.category,
      action_name: input.actionName,
      status: input.status,
      path: input.path ?? null,
      referrer_path: input.referrerPath ?? null,
      resource: input.resource ?? null,
      message: input.message ?? null,
      duration_ms: input.durationMs ?? null,
      session_id: getSessionId(),
      visitor_id: getVisitorId(),
      user_id: input.userId ?? profile?.id ?? null,
      customer_email: input.customerEmail ?? profile?.email ?? null,
      customer_name: input.customerName ?? profile?.fullName ?? null,
      order_id: input.orderId ?? null,
      ip_address: null,
      metadata: input.metadata ?? {},
      occurred_at: input.occurredAt ?? new Date().toISOString(),
    })
    .select(
      'id, request_kind, category, action_name, status, path, referrer_path, resource, message, duration_ms, session_id, visitor_id, user_id, customer_email, customer_name, order_id, ip_address, metadata, occurred_at, created_at',
    )
    .single();

  if (error) {
    throw error;
  }

  return normalizeActivityLog(data as ActivityLogRecord);
}

export const activityLogger = {
  getSessionId,
  getVisitorId,

  async log(input: ActivityLogInput): Promise<ActivityLog> {
    return insertLog(input);
  },

  async claimCurrentIdentity(): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }

    const { userId, profile } = useAuthStore.getState();

    if (!userId || !profile) {
      return;
    }

    syncTrackingIdentity();

    const visitorId = getVisitorId();
    const sessionId = getSessionId();
    const claimedSessionKey = `${userId}:${sessionId}`;

    if (window.sessionStorage.getItem(CLAIMED_SESSION_KEY) === claimedSessionKey) {
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('claim-activity-identity', {
        body: {
          visitorId,
          sessionId,
          accessToken: session.access_token,
        },
      });

      if (error) {
        throw error;
      }

      window.sessionStorage.setItem(CLAIMED_SESSION_KEY, claimedSessionKey);
    } catch (error) {
      console.error('Falha ao vincular identidade da jornada:', error);
    }
  },

  async safeLog(input: ActivityLogInput): Promise<void> {
    try {
      await insertLog(input);
    } catch (error) {
      console.error('Falha ao persistir activity log:', error);
    }
  },

  async trackPostOperation<T>(options: LoggedOperationOptions, operation: () => Promise<T>): Promise<T> {
    const startedAt = Date.now();

    try {
      const result = await operation();

      await activityLogger.safeLog({
        requestKind: 'POST',
        category: options.category,
        actionName: options.actionName,
        status: 'success',
        resource: options.resource,
        path: options.path ?? (typeof window !== 'undefined' ? window.location.pathname : null),
        customerEmail: options.customerEmail,
        customerName: options.customerName,
        orderId: options.orderId,
        durationMs: Date.now() - startedAt,
        metadata: options.metadata,
      });

      return result;
    } catch (error) {
      await activityLogger.safeLog({
        requestKind: 'POST',
        category: options.category,
        actionName: options.actionName,
        status: 'error',
        resource: options.resource,
        path: options.path ?? (typeof window !== 'undefined' ? window.location.pathname : null),
        customerEmail: options.customerEmail,
        customerName: options.customerName,
        orderId: options.orderId,
        durationMs: Date.now() - startedAt,
        message: error instanceof Error ? error.message : 'Erro desconhecido',
        metadata: options.metadata,
      });

      throw error;
    }
  },
};
