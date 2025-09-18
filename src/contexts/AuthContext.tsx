import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { ProfileCompletionDialog } from '@/components/ProfileCompletionDialog';
import LoadingScreen from '@/components/ui/LoadingScreen';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileCompletionDialog, setShowProfileCompletionDialog] = useState(false);

  const checkProfileCompletion = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('profile_completed')
        .eq('id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') { // Ignore 'exact one row' error for new users
        throw error;
      }

      if (data && !data.profile_completed) {
        setShowProfileCompletionDialog(true);
      }
    } catch (error) {
      console.error('Error checking profile completion:', error);
    }
  };

  useEffect(() => {
    // Set up auth state listener with de-duplication
    let lastEvent = '';
    let lastUserId = '';
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const currentUserId = session?.user?.id || '';
        
        // Reduce auth churn logging
        if (event === lastEvent && currentUserId === lastUserId) {
          return;
        }
        
        console.log('Auth state change:', event, session?.user?.email);
        lastEvent = event;
        lastUserId = currentUserId;
        
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Handle OAuth callback redirect
        if (event === 'SIGNED_IN' && session) {
          checkProfileCompletion(session.user.id);
          // Clean up the URL if it contains OAuth tokens
          if (window.location.hash.includes('access_token')) {
            window.history.replaceState({}, document.title, window.location.pathname);
            // Redirect to home page
            window.location.href = '/';
          }
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('Initial session check:', session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await checkProfileCompletion(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, firstName?: string, lastName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          first_name: firstName,
          last_name: lastName,
        }
      }
    });
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`
      }
    });
    return { error };
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Sign out error (likely already signed out):', error);
    } finally {
      // Always clear local state regardless of API response
      setSession(null);
      setUser(null);
      setShowProfileCompletionDialog(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
    }}>
      {showProfileCompletionDialog && user && (
        <ProfileCompletionDialog
          user={user}
          open={showProfileCompletionDialog}
          onOpenChange={setShowProfileCompletionDialog}
          onComplete={() => setShowProfileCompletionDialog(false)}
        />
      )}
      {loading ? <LoadingScreen message="Authenticating..." /> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
