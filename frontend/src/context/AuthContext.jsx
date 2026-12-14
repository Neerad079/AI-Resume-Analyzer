import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onLoginRanOut } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('hireiq_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      try {
        localStorage.removeItem('hireiq_user');
        localStorage.removeItem('hireiq_token');
      } catch {
        // Ignore cleanup failure (e.g. disabled or restricted storage)
      }
      return null;
    }
  });

  const [ended, setEnded] = useState(''); // how the last login ended: you 'left', or it 'ran out'

  const login = useCallback((userData, token) => {
    localStorage.setItem('hireiq_token', token);
    localStorage.setItem('hireiq_user', JSON.stringify(userData));
    setEnded('');
    setUser(userData);
  }, []);

  const end = useCallback((how) => {
    localStorage.removeItem('hireiq_token');
    localStorage.removeItem('hireiq_user');
    setEnded(how);
    setUser(null);
  }, []);
  const logout = useCallback(() => end('left'), [end]);
  useEffect(() => onLoginRanOut(() => end('ran out')), [end]);

  const auth = useMemo(() => ({ user, ended, login, logout }), [user, ended, login, logout]);
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
