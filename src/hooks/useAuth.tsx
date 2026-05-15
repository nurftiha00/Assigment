import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { UserProfile } from '../types';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, pass: string) => Promise<{ error: any }>;
  signUp: (email: string, pass: string, metadata: { displayName: string, role?: string }) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('uid', uid)
        .single();

      if (error && error.code === 'PGRST116') {
        const supabase = getSupabase();
        // Profile doesn't exist, create it
        const { data: newUser } = await supabase.auth.getUser();
        const newProfile: UserProfile = {
          uid,
          email: newUser.user?.email || '',
          displayName: newUser.user?.user_metadata?.displayName || 'User',
          photoURL: newUser.user?.user_metadata?.photoURL || '',
          role: newUser.user?.user_metadata?.role || 'client',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const { error: insertError } = await supabase.from('profiles').insert(newProfile);
        if (!insertError) setProfile(newProfile);
      } else if (data) {
        setProfile(data as UserProfile);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  useEffect(() => {
    const supabase = getSupabase();
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    // Listen for changes on auth state (signed in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) throw error;
  };

  const signIn = async (email: string, pass: string) => {
    const supabase = getSupabase();
    const res = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    return { error: res.error };
  };

  const signUp = async (email: string, pass: string, metadata: { displayName: string, role?: string }) => {
    const supabase = getSupabase();
    const res = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: metadata,
      },
    });
    return { error: res.error };
  };

  const logout = async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, loginWithGoogle, logout, refreshProfile, signIn, signUp }}>
      {children}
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
