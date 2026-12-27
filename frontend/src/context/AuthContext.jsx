
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import authApi from "@/services/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing authentication
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authApi.getCurrentUser();

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore session when application loads
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login
  const login = async (credentials) => {
    const result = await authApi.login(credentials);

    setUser(result.user);

    return result.user;
  };

  // Register
  const register = async (userData) => {
    const result = await authApi.register(userData);

    setUser(result.user);

    return result.user;
  };

  // Logout
  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
