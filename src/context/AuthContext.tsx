import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types/api';

const TOKEN_STORAGE_KEY = 'secure_notes_jwt';

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isHydrating: boolean;
  setSession: (token: string, user: User) => void;
  updateUserLocal: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    window.localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState<boolean>(() => Boolean(token));

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const setSession = useCallback((nextToken: string, nextUser: User) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setIsHydrating(false);
  }, []);

  const updateUserLocal = useCallback((nextUser: User) => {
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setIsHydrating(false);
      return;
    }

    setIsHydrating(true);
    api
      .getMe(token)
      .then((res) => {
        if (active) {
          setUser(res.data);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setIsHydrating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, logout]);

  const value = useMemo(
    () => ({ token, user, isHydrating, setSession, updateUserLocal, logout }),
    [token, user, isHydrating, setSession, updateUserLocal, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
