import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

const TOKEN_KEY = 'brightpath_token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      const result = await apiRequest('/api/auth/me', { token });
      if (!active) return;

      if (!result.ok) {
        logout();
      } else {
        setUser(result.data.user);
      }
      setLoading(false);
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = useCallback(async (email, password) => {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    if (!result.ok) {
      return result;
    }

    localStorage.setItem(TOKEN_KEY, result.data.token);
    setToken(result.data.token);
    setUser(result.data.user);
    return result;
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
