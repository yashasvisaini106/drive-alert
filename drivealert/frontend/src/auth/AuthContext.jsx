import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const logout = () => {
    localStorage.removeItem('drivealert_token');
    localStorage.removeItem('drivealert_user_email');
    localStorage.removeItem('drivealert_user_name');
    localStorage.removeItem('drivealert_user_role');
    setUser(null);
  };

  useEffect(() => {
    const email = localStorage.getItem('drivealert_user_email');
    const name = localStorage.getItem('drivealert_user_name');
    const role = localStorage.getItem('drivealert_user_role');
    const token = localStorage.getItem('drivealert_token');

    if (email && name && role) {
      setUser({ email, name, role });
      return;
    }

    if (token) {
      axiosClient.get('/users/me')
        .then((response) => {
          const payload = response.data;
          localStorage.setItem('drivealert_user_email', payload.email);
          localStorage.setItem('drivealert_user_name', payload.name);
          localStorage.setItem('drivealert_user_role', payload.role);
          setUser({ email: payload.email, name: payload.name, role: payload.role });
        })
        .catch(() => logout());
    }
  }, []);

  const login = async (email, password) => {
    const response = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('drivealert_token', response.data.token);
    localStorage.setItem('drivealert_user_email', response.data.email);
    localStorage.setItem('drivealert_user_name', response.data.name);
    localStorage.setItem('drivealert_user_role', response.data.role);
    setUser({ email: response.data.email, name: response.data.name, role: response.data.role });
    return response.data;
  };

  const register = async (payload) => {
    const response = await axiosClient.post('/auth/register', payload);
    localStorage.setItem('drivealert_token', response.data.token);
    localStorage.setItem('drivealert_user_email', response.data.email);
    localStorage.setItem('drivealert_user_name', response.data.name);
    localStorage.setItem('drivealert_user_role', response.data.role);
    setUser({ email: response.data.email, name: response.data.name, role: response.data.role });
    return response.data;
  };

  const registerAdmin = async (payload) => {
    const response = await axiosClient.post('/auth/admin/register', payload);
    localStorage.setItem('drivealert_token', response.data.token);
    localStorage.setItem('drivealert_user_email', response.data.email);
    localStorage.setItem('drivealert_user_name', response.data.name);
    localStorage.setItem('drivealert_user_role', response.data.role);
    setUser({ email: response.data.email, name: response.data.name, role: response.data.role });
    return response.data;
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, login, register, registerAdmin, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
