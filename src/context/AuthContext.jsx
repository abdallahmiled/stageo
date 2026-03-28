import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AuthContext = createContext(null);
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('stagelink_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(!!localStorage.getItem('stagelink_token'));

  const login = useCallback((userData, token = null) => {
    setUser(userData);
    localStorage.setItem('stagelink_user', JSON.stringify(userData));
    if (token) localStorage.setItem('stagelink_token', token);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('stagelink_user');
    localStorage.removeItem('stagelink_token');
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('stagelink_token');
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setUser(data.user);
        localStorage.setItem('stagelink_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('stagelink_token');
        localStorage.removeItem('stagelink_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = { user, login, logout, loading, isAuthenticated: !!user };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
