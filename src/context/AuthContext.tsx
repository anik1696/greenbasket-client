'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, getStoredToken, setStoredToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { extractErrorMessage } from '@/lib/utils';
import type { StoreInfo, UserProfile, UserRole } from '@/types';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  photoURL?: string;
  role: 'customer' | 'store_manager';
  storeName?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  store: StoreInfo | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<void>;
  loginWithGoogle: (intendedRole?: 'customer' | 'store_manager', redirectTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateLocalUser: (updated: UserProfile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PENDING_ROLE_KEY = 'gb_oauth_pending_role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrateSession = useCallback(async () => {
    try {
      const token = getStoredToken();
      if (token) {
        const { data } = await api.get<{ user: UserProfile; store: StoreInfo | null }>('/api/auth/me');
        setUser(data.user);
        setStore(data.store);
        setLoading(false);
        return;
      }

      // Check Better Auth session (e.g., right after Google OAuth redirect)
      const sessionRes = await Promise.race([
        authClient.getSession().catch(() => null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
      ]);
      const sessionUser = sessionRes?.data?.user as
        | { email?: string; name?: string; image?: string; role?: UserRole }
        | undefined;

      if (sessionUser?.email) {
        const pendingRole =
          typeof window !== 'undefined'
            ? (window.sessionStorage.getItem(PENDING_ROLE_KEY) as 'customer' | 'store_manager' | null)
            : null;

        const { data } = await api.post<{ token: string; user: UserProfile }>('/api/auth/jwt', {
          email: sessionUser.email,
          name: sessionUser.name,
          image: sessionUser.image,
          role: pendingRole || sessionUser.role || 'customer',
        });

        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem(PENDING_ROLE_KEY);
        }

        setStoredToken(data.token);
        setUser(data.user);

        if (data.user.role === 'store_manager') {
          const me = await api.get<{ user: UserProfile; store: StoreInfo | null }>('/api/auth/me');
          setStore(me.data.store);
        }
      } else {
        setUser(null);
        setStore(null);
      }
    } catch {
      setStoredToken(null);
      setUser(null);
      setStore(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    const { data } = await api.post<{ token: string; user: UserProfile }>('/api/auth/login', {
      email,
      password,
    });
    setStoredToken(data.token);
    setUser(data.user);

    if (data.user.role === 'store_manager') {
      try {
        const me = await api.get<{ store: StoreInfo | null }>('/api/auth/me');
        setStore(me.data.store);
      } catch {
        setStore(null);
      }
    }
    return data.user;
  };

  const register = async (payload: RegisterPayload): Promise<void> => {
    await api.post('/api/auth/register', payload);
  };

  const loginWithGoogle = async (
    intendedRole?: 'customer' | 'store_manager',
    redirectTo = '/'
  ) => {
    try {
      if (typeof window !== 'undefined') {
        if (intendedRole) {
          window.sessionStorage.setItem(PENDING_ROLE_KEY, intendedRole);
        } else {
          window.sessionStorage.removeItem(PENDING_ROLE_KEY);
        }
      }
      const callbackURL =
        typeof window !== 'undefined' && redirectTo.startsWith('/')
          ? `${window.location.origin}${redirectTo}`
          : redirectTo;
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (result?.error) {
        toast.error(
          result.error.message ||
            'Google sign-in failed. Please check your Google OAuth settings.'
        );
      }
    } catch (err) {
      toast.error(
        extractErrorMessage(
          err,
          'Google sign-in is not configured yet. Please use email and password.'
        )
      );
    }
  };

  const logout = async () => {
    setStoredToken(null);
    setUser(null);
    setStore(null);
    try {
      await authClient.signOut();
    } catch {
      // Ignore Better Auth signout failure when using JWT-only session
    }
    toast.success('Signed out successfully.');
  };

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) return;
    try {
      const { data } = await api.get<{ user: UserProfile; store: StoreInfo | null }>('/api/auth/me');
      setUser(data.user);
      setStore(data.store);
    } catch {
      // Keep current state
    }
  }, []);

  const updateLocalUser = (updated: UserProfile) => {
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        store,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        refreshUser,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
