import { supabase } from './apiClient';

export const newsletterService = {
  async subscribe(email: string, fullName?: string) {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      throw new Error('Informe um email válido.');
    }

    const { error } = await supabase.from('newsletter_subscribers').insert({
      email: normalizedEmail,
      full_name: fullName?.trim() || null,
      source: 'site',
    });

    if (error) {
      if (error.code === '23505') {
        throw new Error('Este email ja esta cadastrado na newsletter.');
      }

      throw error;
    }
  },
};
