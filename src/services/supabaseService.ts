interface SupabaseConfig {
  url: string;
  anonKey: string;
  enabled: boolean;
}

interface SupabaseAuthStrategy {
  provider: 'mock' | 'supabase';
  message: string;
}

export const supabaseConfig: SupabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  enabled: Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
};

export function getSupabaseAuthStrategy(): SupabaseAuthStrategy {
  if (!supabaseConfig.enabled) {
    return {
      provider: 'mock',
      message: 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar Supabase Auth.',
    };
  }

  return {
    provider: 'supabase',
    message: 'Supabase configurado e pronto para autenticação real.',
  };
}
