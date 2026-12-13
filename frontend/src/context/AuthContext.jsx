import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const handleLogoutEvent = () => setUser(null);
    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    const info = { userId: data.userId, username: data.username, fullName: data.fullName };
    localStorage.setItem('user', JSON.stringify(info));
    setUser(info);
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    saveSession(data);
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    saveSession(data);
  };

  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);