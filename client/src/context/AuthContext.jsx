import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getToken, setToken, clearToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const verifySession = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/auth/me', { auth: true });
      setAdmin(data.admin);
    } catch {
      clearToken();
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    try {
      if (getToken()) {
        await apiRequest('/auth/logout', { method: 'POST', auth: true });
      }
    } catch {
      // Clear local session regardless
    } finally {
      clearToken();
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ admin, loading, isAuthenticated: Boolean(admin), login, logout, refresh: verifySession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
