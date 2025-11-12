import React, { createContext, useState, useContext, useEffect } from 'react';
import { getUser, setUser as saveUser, getAuthToken, setAuthToken, logout as performLogout } from '../utils/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const token = getAuthToken();
      const savedUser = getUser();
      
      if (token && savedUser) {
        setUser(savedUser);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = (token, userData) => {
    setAuthToken(token);
    saveUser(userData);
    setUser(userData);
  };

  const logout = () => {
    performLogout();
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
