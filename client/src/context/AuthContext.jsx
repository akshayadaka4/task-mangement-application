import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('taskpulse_token'));
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useToast();

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await api.getMe();
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('taskpulse_user', JSON.stringify(res.user));
      }
    } catch (err) {
      console.warn('Session expired or invalid token:', err);
      logout(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }

    const handleUnauthorized = () => {
      logout(false);
      showError('Session expired. Please log in again.');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [token, fetchCurrentUser]);

  const login = async (email, password) => {
    try {
      const res = await api.login({ email, password });
      if (res.success) {
        localStorage.setItem('taskpulse_token', res.token);
        localStorage.setItem('taskpulse_user', JSON.stringify(res.user));
        setToken(res.token);
        setUser(res.user);
        success(`Welcome back, ${res.user.name}!`);
        return true;
      }
    } catch (err) {
      showError(err.message || 'Login failed');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.register(userData);
      if (res.success) {
        localStorage.setItem('taskpulse_token', res.token);
        localStorage.setItem('taskpulse_user', JSON.stringify(res.user));
        setToken(res.token);
        setUser(res.user);
        success(`Account created! Welcome to TaskPulse, ${res.user.name}.`);
        return true;
      }
    } catch (err) {
      showError(err.message || 'Registration failed');
      return false;
    }
  };

  const logout = (notify = true) => {
    localStorage.removeItem('taskpulse_token');
    localStorage.removeItem('taskpulse_user');
    setToken(null);
    setUser(null);
    if (notify) {
      success('Logged out successfully.');
    }
  };

  const updateProfile = async (data) => {
    try {
      const res = await api.updateProfile(data);
      if (res.success) {
        setUser(res.user);
        localStorage.setItem('taskpulse_user', JSON.stringify(res.user));
        success('Profile updated successfully');
        return true;
      }
    } catch (err) {
      showError(err.message || 'Failed to update profile');
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        refreshUser: fetchCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
