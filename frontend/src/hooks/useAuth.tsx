import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { User, Session } from '@supabase/supabase-js';

type UserRole = 'farmer' | 'vet' | 'admin' | 'veterinarian' | null;

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: UserRole;
  profileName: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo Mode Bypass
    const demoRole = localStorage.getItem('demo_role');
    if (demoRole) {
      setSession({} as any);
      setUser({ id: 'demo-user-123', email: `${demoRole}@test.com` } as any);
      setRole(demoRole as UserRole);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchRole(session.user);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          await fetchRole(session.user);
        } else {
          setRole(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchRole = async (sessionUser: User) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', sessionUser.id)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      const pendingRole = localStorage.getItem('pending_role');
      const fullName = sessionUser.user_metadata?.full_name || '';

      if (data) {
        if (pendingRole && pendingRole !== data.role) {
           // Allow overwriting role for easy testing/demo
           await supabase.from('profiles').update({ role: pendingRole }).eq('id', sessionUser.id);
           setRole(pendingRole as UserRole);
           localStorage.removeItem('pending_role');
        } else {
           if (data.role) setRole(data.role as UserRole);
        }
        if (data.full_name) setProfileName(data.full_name);
      } else {
        if (pendingRole) {
           await supabase.from('profiles').insert([{ 
             id: sessionUser.id, 
             role: pendingRole, 
             full_name: fullName 
           }]);
           setRole(pendingRole as UserRole);
           setProfileName(fullName);
           localStorage.removeItem('pending_role');
        } else {
           setRole(null);
        }
      }
    } catch (error) {
      console.error("Error fetching role from Supabase:", error);
      setRole(null);
    }
    setLoading(false);
  };

  const signOut = async () => {
    localStorage.removeItem('demo_role');
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ session, user, role, profileName, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
