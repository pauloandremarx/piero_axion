import { createClient } from 'npm:@supabase/supabase-js@2.49.8';

interface AuthenticatedUser {
  id: string;
  email?: string;
}

function getBearerToken(request: Request): string | null {
  const authorization = request.headers.get('Authorization')?.trim();

  if (!authorization) {
    return null;
  }

  const [scheme, token] = authorization.split(' ');

  if (scheme?.toLowerCase() !== 'bearer' || !token?.trim()) {
    return null;
  }

  return token.trim();
}

export function resolveAccessToken(request: Request, bodyAccessToken?: string): string | null {
  return getBearerToken(request) ?? bodyAccessToken?.trim() ?? null;
}

export async function getAuthenticatedUser(
  supabaseUrl: string,
  supabaseAnonKey: string,
  accessToken: string,
): Promise<AuthenticatedUser | null> {
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email,
  };
}
