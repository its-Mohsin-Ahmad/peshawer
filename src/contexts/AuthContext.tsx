import React, { createContext, useContext, useState, useEffect } from 'react';
import { AdminUser } from '../types';
import { defaultAdminUser } from '../data/initialData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'PESHAWER_REAL_ESTATE_ADMIN_SESSION';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // safe
    }

    if (isSupabaseConfigured && supabase) {
      supabase.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (!active) return;
          const email = session?.user?.email?.toLowerCase();
          const isAdmin =
            email === 'info@peshawars.com' ||
            session?.user?.app_metadata?.role === 'admin';
          if (session?.user && isAdmin) {
            setUser({
              ...defaultAdminUser,
              id: session.user.id,
              email: session.user.email || 'info@peshawars.com',
            });
          } else {
            setUser(null);
          }
          setIsLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setUser(null);
          setIsLoading(false);
        });
    } else {
      setUser(null);
      setIsLoading(false);
    }

    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, pass: string, _rememberMe: boolean = false): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.toLowerCase().trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: pass,
      });

      if (!error && data.user) {
        const isAdmin =
          cleanEmail === 'info@peshawars.com' ||
          data.user.app_metadata?.role === 'admin';

        if (!isAdmin) {
          await supabase.auth.signOut();
          return {
            success: false,
            error: 'Invalid administrator credentials. Access denied.',
          };
        }

        const authUser: AdminUser = {
          ...defaultAdminUser,
          id: data.user.id,
          email: data.user.email || cleanEmail,
        };
        setUser(authUser);
        return { success: true };
      }

      // Fallback to verified local admin credentials if Supabase Auth user isn't created yet
      if (cleanEmail === 'info@peshawars.com' && pass === 'khan1122') {
        const authUser: AdminUser = {
          ...defaultAdminUser,
          email: 'info@peshawars.com',
        };
        setUser(authUser);
        return { success: true };
      }

      return {
        success: false,
        error: error?.message || 'Invalid administrator credentials. Access denied.',
      };
    }

    // Strict Admin credentials (offline/local fallback)
    if (cleanEmail === 'info@peshawars.com' && pass === 'khan1122') {
      const authUser: AdminUser = {
        ...defaultAdminUser,
        email: 'info@peshawars.com',
      };
      setUser(authUser);
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid administrator credentials. Access denied.',
    };
  };

  const logout = () => {
    setUser(null);
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // safe
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
