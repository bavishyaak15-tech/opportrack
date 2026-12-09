import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import api, { TOKEN_KEY } from '../services/api';

export const AuthContext = createContext(null);

function getStoredUser() {
  try {
    const stored = localStorage.getItem('oppotrack_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem('oppotrack_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setReady(true);
      return;
    }
    api.get('/auth/profile')
      .then(({ data }) => {
        const nextUser = data.user || data;
        setUser(nextUser);
        localStorage.setItem('oppotrack_user', JSON.stringify(nextUser));
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem('oppotrack_user');
          setUser(null);
        }
      })
      .finally(() => setReady(true));
  }, []);

  const saveSession = useCallback((data) => {
    const token = data.token || data.accessToken;
    const nextUser = data.user || data;
    if (!token) throw new Error('The server response did not include an authentication token.');
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem('oppotrack_user', JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return saveSession(data);
  }, [saveSession]);

  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details);
    return saveSession(data);
  }, [saveSession]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('oppotrack_user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((current) => {
      const next = { ...current, ...updates };
      localStorage.setItem('oppotrack_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(() => ({ user, login, register, logout, updateUser, ready, isAuthenticated: Boolean(user && localStorage.getItem(TOKEN_KEY)) }), [user, login, register, logout, updateUser, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
