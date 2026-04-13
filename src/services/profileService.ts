import type { CustomerProfile } from '@/types/domain';
import { activityLogger } from './activityLogger';
import { supabase } from './apiClient';

interface DbProfileRecord {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  cpf: string | null;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

function normalizeProfile(record: DbProfileRecord): CustomerProfile {
  return {
    id: record.id,
    email: record.email,
    fullName: record.full_name ?? '',
    phone: record.phone,
    cpf: record.cpf,
    role: record.role,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

export const profileService = {
  async getMyProfile(): Promise<CustomerProfile | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, cpf, role, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !data) {
      console.error('Erro ao buscar perfil do usuário:', error);
      return null;
    }

    return normalizeProfile(data as DbProfileRecord);
  },

  async updateMyCheckoutData(payload: {
    fullName: string;
    phone: string;
    cpf: string;
  }): Promise<void> {
    return activityLogger.trackPostOperation(
      {
        category: 'profile',
        actionName: 'update_checkout_profile',
        resource: 'profiles',
        customerName: payload.fullName,
      },
      async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: payload.fullName.trim(),
            phone: payload.phone.trim() || null,
            cpf: payload.cpf.trim() || null,
          })
          .eq('id', user.id);

        if (error) {
          throw error;
        }
      },
    );
  },
};
