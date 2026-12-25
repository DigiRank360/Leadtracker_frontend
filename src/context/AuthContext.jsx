import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const api = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth`;
const TOKEN_KEY = 'leadflow.auth.token';
const USER_KEY = 'leadflow.auth.user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; } });
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    fetch(`${api}/me`, { headers: { Authorization: `Bearer ${token}` } }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Session expired');
      setUser(data.user); localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }).catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUser(null); }).finally(() => setChecking(false));
  }, []);

  const value = useMemo(() => ({ user, checking, async authenticate(action, form) {
    const response = await fetch(`${api}/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Unable to sign in. Please try again.');
    localStorage.setItem(TOKEN_KEY, data.token); localStorage.setItem(USER_KEY, JSON.stringify(data.user)); setUser(data.user); return data.user;
  }, signOut() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUser(null); } }), [user, checking]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within AuthProvider.'); return context; }
