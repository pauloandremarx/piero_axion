import { supabase } from './apiClient';

export const quickAuthService = {
  async registerAndSignIn(fullName: string, email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const generatedPassword = `Qa!${crypto.randomUUID()}${Date.now()}`;

    const { error: registerError } = await supabase.functions.invoke('quick-register', {
      body: {
        fullName,
        email: normalizedEmail,
        password: generatedPassword,
      },
    });

    if (registerError) {
      throw registerError;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: generatedPassword,
    });

    if (signInError) {
      throw signInError;
    }
  },
};
