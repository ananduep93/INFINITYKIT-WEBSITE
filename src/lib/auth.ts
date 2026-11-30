import { supabase, isSupabaseConfigured } from './supabase';

export interface UnifiedUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  provider: 'supabase';
}

export const mapSupabaseUserToUnified = (sbUser: any): UnifiedUser => ({
  uid: sbUser.id,
  email: sbUser.email || null,
  displayName: sbUser.user_metadata?.display_name || sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'User',
  photoURL: sbUser.user_metadata?.avatar_url || '',
  provider: 'supabase'
});

export const authService = {
  async loginWithGoogle(): Promise<any> {
    try {
      console.log('[Supabase Auth] Starting Google OAuth Sign-In...');
      if (!isSupabaseConfigured) {
        console.warn('[Auth] Supabase URL unconfigured. Creating local mock Google session.');
        const guestId = `google_user_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userId', guestId);
        if (typeof window !== 'undefined') {
          window.location.href = '/dashboard?auth=login';
        }
        return { user: { id: guestId } };
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' 
            ? `${window.location.origin}/dashboard?auth=login` 
            : undefined
        }
      });
      if (error) throw error;
      localStorage.setItem('isLoggedIn', 'true');
      return data;
    } catch (error) {
      console.error('Google login failed:', error);
      throw error;
    }
  },

  async handleRedirectResult(): Promise<UnifiedUser | null> {
    if (typeof window === 'undefined') return null;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userId', session.user.id);
        localStorage.setItem('supabaseSession', JSON.stringify(session));
        return mapSupabaseUserToUnified(session.user);
      }
    } catch (error) {
      console.error('Redirect result error:', error);
    }
    return null;
  },

  async signUpWithEmail(email: string, password: string, name: string): Promise<UnifiedUser> {
    try {
      console.log('[Supabase Auth] Registering user...');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name || email.split('@')[0]
          }
        }
      });
      if (error) throw error;
      if (!data.user) throw new Error('Sign-up failed to return user data.');

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userId', data.user.id);
      if (data.session) {
        localStorage.setItem('supabaseSession', JSON.stringify(data.session));
      }

      return mapSupabaseUserToUnified(data.user);
    } catch (error) {
      console.error('Email Sign-Up Error:', error);
      throw error;
    }
  },

  async loginWithEmail(email: string, password: string): Promise<UnifiedUser> {
    try {
      console.log('[Supabase Auth] Logging in...');
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.user) throw new Error('Login failed to return user data.');

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userId', data.user.id);
      if (data.session) {
        localStorage.setItem('supabaseSession', JSON.stringify(data.session));
      }

      return mapSupabaseUserToUnified(data.user);
    } catch (error) {
      console.error('Email Sign-In Error:', error);
      throw error;
    }
  },

  async loginAnonymously(): Promise<UnifiedUser> {
    // Supabase supports anonymous sign-in via signInAnonymously in newer versions or standard signUp/signIn.
    // If not enabled, we fallback to a local mock guest user for absolute privacy since the tools are client-side!
    try {
      console.log('[Supabase Auth] Anonymous Sign-In / Guest Mode...');
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) {
        console.warn('Supabase anonymous sign-in failed, using client-side guest mock:', error.message);
        const guestId = `guest_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userId', guestId);
        return {
          uid: guestId,
          email: null,
          displayName: 'Guest User',
          photoURL: '',
          provider: 'supabase'
        };
      }
      if (!data.user) throw new Error('Anonymous sign-in failed');
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userId', data.user.id);
      return mapSupabaseUserToUnified(data.user);
    } catch (error) {
      console.error('Anonymous Sign-In Error:', error);
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      console.log('[Supabase Auth] Logging out...');
      await supabase.auth.signOut();

      // Clean local storage items
      const toolKeys = [
        'todolist', 'todos', 'savedPasswords', 'quicknotes', 'quickNotes',
        'infinityKitExpenseDB', 'infinityKitSettings', 'recentTools', 'recentSearches',
        'favorites', 'aichatbot_history', 'passwords', 'notes', 'expenses', 'aiChats'
      ];
      toolKeys.forEach(key => localStorage.removeItem(key));
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userId');
      localStorage.removeItem('supabaseSession');
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  },

  onAuthChange(callback: (user: UnifiedUser | null) => void) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log(`[Supabase Auth Event]: ${event}`);
      if (session?.user) {
        localStorage.setItem('supabaseSession', JSON.stringify(session));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userId', session.user.id);
        callback(mapSupabaseUserToUnified(session.user));
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('supabaseSession');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userId');
        callback(null);
      } else {
        const userId = localStorage.getItem('userId');
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (isLoggedIn && userId && (userId.startsWith('guest_') || userId.startsWith('google_user_'))) {
          callback({
            uid: userId,
            email: null,
            displayName: userId.startsWith('google_user_') ? 'Google Guest' : 'Guest User',
            photoURL: '',
            provider: 'supabase'
          });
        } else {
          callback(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  },

  async resetPassword(email: string): Promise<void> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login?reset=true` : undefined
      });
      if (error) throw error;
    } catch (error) {
      console.error('Password reset failed:', error);
      throw error;
    }
  },

  async updateDisplayName(name: string): Promise<void> {
    try {
      const { error } = await supabase.auth.updateUser({
        data: { display_name: name }
      });
      if (error) throw error;
    } catch (error) {
      console.error('Failed to update display name:', error);
      throw error;
    }
  }
};

export default authService;
