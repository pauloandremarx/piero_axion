import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { activityLogger } from '@/services/activityLogger';

interface ActiveVisit {
  path: string;
  referrerPath: string | null;
  enteredAt: number;
  flushedAt?: number | null;
}

function resolveDocumentReferrerPath() {
  if (typeof document === 'undefined' || !document.referrer || typeof window === 'undefined') {
    return null;
  }

  try {
    const referrerUrl = new URL(document.referrer);

    if (referrerUrl.origin !== window.location.origin) {
      return null;
    }

    return `${referrerUrl.pathname}${referrerUrl.search}`;
  } catch {
    return null;
  }
}

export default function NavigationTracker() {
  const location = useLocation();
  const activeVisitRef = useRef<ActiveVisit | null>(null);

  useEffect(() => {
    function flushActiveVisit() {
      const currentVisit = activeVisitRef.current;

      if (!currentVisit || currentVisit.flushedAt) {
        return;
      }

      const now = Date.now();
      currentVisit.flushedAt = now;

      void activityLogger.safeLog({
        requestKind: 'GET',
        category: 'navigation',
        actionName: 'page_view',
        status: 'success',
        path: currentVisit.path,
        referrerPath: currentVisit.referrerPath,
        resource: currentVisit.path,
        durationMs: Math.max(0, now - currentVisit.enteredAt),
        metadata: {
          exitPath: currentVisit.path,
          lifecycle: 'pagehide',
        },
      });
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        flushActiveVisit();
      }
    }

    window.addEventListener('pagehide', flushActiveVisit);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', flushActiveVisit);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const nextPath = `${location.pathname}${location.search}`;
    const now = Date.now();
    const previousVisit = activeVisitRef.current;

    if (previousVisit && !previousVisit.flushedAt) {
      void activityLogger.safeLog({
        requestKind: 'GET',
        category: 'navigation',
        actionName: 'page_view',
        status: 'success',
        path: previousVisit.path,
        referrerPath: previousVisit.referrerPath,
        resource: previousVisit.path,
        durationMs: Math.max(0, now - previousVisit.enteredAt),
        metadata: {
          nextPath,
        },
      });
    }

    activeVisitRef.current = {
      path: nextPath,
      referrerPath: previousVisit?.path ?? resolveDocumentReferrerPath(),
      enteredAt: now,
      flushedAt: null,
    };
  }, [location.pathname, location.search]);

  return null;
}
