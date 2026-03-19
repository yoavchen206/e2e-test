import { create } from 'zustand';
import type { User } from '@resumeapp/shared-types';
import { supabase } from '../lib/supabase';
import { authApi } from '../lib/api-client';

interface AuthState {
  user: User | null;
  supabaseSession: { access_token: string; user: { id: string; email?: string } } | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  supabaseSession: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true });
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        set({ supabaseSession: session as AuthState['supabaseSession'] });
        try {
          const user = await authApi.getMe();
          set({ user });
        } catch {
          // Not yet synced — try to sync
          if (session.user?.email) {
            await authApi.syncProfile({
              id: session.user.id,
              email: session.user.email,
              displayName: session.user.user_metadata?.full_name,
              avatarUrl: session.user.user_metadata?.avatar_url,
            });
            const user = await authApi.getMe();
            set({ user });
          }
        }
      }
    } catch {
      // silent — user just won't be authenticated
    } finally {
      set({ isLoading: false, isInitialized: true });
    }

    // Listen to auth state changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        set({ supabaseSession: session as AuthState['supabaseSession'] });
        try {
          const user = await authApi.getMe();
          set({ user });
        } catch {
          if (session.user?.email) {
            await authApi.syncProfile({
              id: session.user.id,
              email: session.user.email,
              displayName: session.user.user_metadata?.full_name,
              avatarUrl: session.user.user_metadata?.avatar_url,
            });
            const user = await authApi.getMe();
            set({ user });
          }
        }
      } else if (event === 'SIGNED_OUT') {
        set({ user: null, supabaseSession: null });
      } else if (event === 'TOKEN_REFRESHED' && session) {
        set({ supabaseSession: session as AuthState['supabaseSession'] });
      }
    });
  },

  signInWithEmail: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed';
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  signUpWithEmail: async (email, password, displayName) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: displayName },
        },
      });
      if (error) throw new Error(error.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign up failed';
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithGoogle: async () => {
    // Google OAuth is handled via expo-auth-session in the UI layer
    // This is a placeholder that initiates the supabase OAuth flow
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'resumeapp://auth/callback',
        },
      });
      if (error) throw new Error(error.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign in failed';
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    set({ isLoading: true });
    try {
      await supabase.auth.signOut();
      set({ user: null, supabaseSession: null });
    } finally {
      set({ isLoading: false });
    }
  },

  refreshUser: async () => {
    try {
      const user = await authApi.getMe();
      set({ user });
    } catch {
      // silent
    }
  },

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
