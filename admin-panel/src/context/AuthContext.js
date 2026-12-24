import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Configure axios defaults for admin panel
axios.defaults.baseURL = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'production' ? 'https://suyash-s-space-1.onrender.com' : 'http://localhost:4000');
axios.defaults.withCredentials = true;
axios.defaults.timeout = 12000;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Add token to requests if available
  useEffect(() => {
    const token = localStorage.getItem('admin-token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  const logout = () => {
    // Clear token
    localStorage.removeItem('admin-token');
    delete axios.defaults.headers.common['Authorization'];

    // Clear state
    setUser(null);
    setIsAuthenticated(false);

    toast.success('Logged out successfully');
  };

  const checkAuthStatus = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin-token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get('/api/auth/verify');
      if (response.data.success && response.data.user?.role === 'admin') {
        setUser(response.data.user);
        setIsAuthenticated(true);
      } else {
        logout();
      }
    } catch (error) {
      // Only log meaningful errors, not connection issues during development
      if (error.code !== 'ERR_NETWORK' && error.code !== 'ERR_CONNECTION_REFUSED') {
        console.error('Auth check failed:', error);
      }
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/auth/login', credentials);

      const { token, user: userData } = response.data;

      if (userData?.role !== 'admin') return { success: false, error: 'Admin access required.' };
      localStorage.setItem('admin-token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Update state
      setUser(userData);
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      const message = !error.response || error.response.status >= 500
        ? 'The portfolio service is unavailable. Try again later.'
        : error.response.data.message || 'Sign-in failed.';
      return { 
        success: false, 
        error: message,
        lockTimeRemaining: error.response?.data?.lockTimeRemaining 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/auth/register', userData);

      if (response.data.success && response.data.user?.role === 'admin') {
        toast.success('Registration successful! Please login.');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed';
      toast.error(message);
      return { 
        success: false, 
        error: message,
        errors: error.response?.data?.details 
      };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    checkAuthStatus
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
