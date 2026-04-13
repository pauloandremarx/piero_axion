import type { Credentials, RegisterPayload } from '@/types/domain';
import { supabase } from './apiClient';

export const authService = {
  async login({ email, senha }: Credentials) {
    return supabase.auth.signInWithPassword({
      email,
      password: senha,
    });
  },
  async register({ nome, email, senha }: RegisterPayload) {
    return supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          full_name: nome,
        },
      },
    });
  },
  async updatePassword(senha: string) {
    return supabase.auth.updateUser({
      password: senha,
    });
  },
};
