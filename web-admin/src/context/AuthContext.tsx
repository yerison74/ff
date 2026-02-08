import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, getStoredToken, setStoredToken, User } from '../services/authApi';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (nombre_usuario: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasPermission: (codigo: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setState({ user: null, loading: false, error: null });
      return;
    }
    try {
      const { user } = await authAPI.me();
      setState({ user, loading: false, error: null });
    } catch {
      setStoredToken(null);
      setState({ user: null, loading: false, error: null });
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (nombre_usuario: string, password: string) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const { token, user } = await authAPI.login(nombre_usuario, password);
        setStoredToken(token);
        setState({ user, loading: false, error: null });
      } catch (err: any) {
        const message =
          err.response?.data?.error || err.message || 'Error al iniciar sesión';
        setState({ user: null, loading: false, error: message });
        throw err;
      }
    },
    []
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setState({ user: null, loading: false, error: null });
  }, []);

  const hasPermission = useCallback(
    (codigo: string) => {
      if (!state.user || !state.user.permisos) return false;
      return state.user.permisos.includes(codigo);
    },
    [state.user]
  );

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    refreshUser,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
