import { create } from 'zustand';
import type { AuthStore } from '@/types/stores';
import { supabase } from '@/services/apiClient';
import { authService } from '@/services/authService';
import { profileService } from '@/services/profileService';
import { quickAuthService } from '@/services/quickAuthService';

let authListenerBound = false;
let authInitializing = false;

export const useAuthStore = create<AuthStore>((set, get) => ({
  userId: null,
  profile: null,
  loading: true,
  initialized: false,
  signIn: async ({ email, senha }) => {
    set({ loading: true });

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) {
      set({ loading: false });
      throw error;
    }

    await get().refreshProfile();
    set({ loading: false });
  },
  signUp: async ({ nome, email, senha }) => {
    set({ loading: true });

    try {
      const { error } = await authService.register({ nome, email, senha });

      if (error) {
        throw error;
      }

      await get().refreshProfile();
      set({ loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ userId: null, profile: null, loading: false });
  },
  initialize: async () => {
    if (get().initialized || authInitializing) {
      return;
    }

    authInitializing = true;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      set({
        userId: session?.user.id ?? null,
        loading: true,
      });

      await get().refreshProfile();

      if (!authListenerBound) {
        supabase.auth.onAuthStateChange((_event, session) => {
          set({
            userId: session?.user.id ?? null,
          });

          void get().refreshProfile();
        });

        authListenerBound = true;
      }

      set({ initialized: true, loading: false });
    } finally {
      authInitializing = false;
    }
  },
  refreshProfile: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      set({ userId: null, profile: null, loading: false });
      return;
    }

    const profile = await profileService.getMyProfile();

    set({
      userId: session.user.id,
      profile,
      loading: false,
    });
  },
}));
