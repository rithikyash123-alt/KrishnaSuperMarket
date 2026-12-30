// src/context/AuthContext.jsx
// React Context for managing user authentication state across the supermarket app

import React, { createContext, useContext, useState, useEffect } from 'react';
import authApi from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('sri_krishna_token') || null);
  const [loading, setLoading] = useState(true);

  // When app loads, check if saved token is valid and fetch user profile
  useEffect(() => {
    async function verifyAuth() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userProfile = await authApi.getProfile();
        setUser(userProfile);
      } catch (error) {
        console.warn('Session expired or token invalid. Clearing credentials.');
        logout();
      } finally {
        setLoading(false);
      }
    }

    verifyAuth();
  }, [token]);

  // Log in user
  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    if (data.token) {
      localStorage.setItem('sri_krishna_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // Register user
  const register = async (name, email, password) => {
    return await authApi.register({ name, email, password });
  };

  // Log out user
  const logout = () => {
    localStorage.removeItem('sri_krishna_token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to consume auth context cleanly
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
