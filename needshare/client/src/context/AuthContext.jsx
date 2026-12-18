import { createContext, useCallback, useEffect, useState } from "react";
import { authService } from "../services/authService";

export const AuthContext = createContext(null);

const TOKEN_KEY = "needshare_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await authService.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const persistSession = (data) => {
    if (data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
    }
    setUser(data.user);
    return data;
  };

  const register = async (formData) => {
    const data = await authService.register(formData);
    return persistSession(data);
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    return persistSession(data);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server request fails
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }
  };

  const updateProfile = async (profileData) => {
    const data = await authService.updateProfile(profileData);
    setUser(data.user);
    return data;
  };

  const refreshUser = async () => {
    const data = await authService.getMe();
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        updateProfile,
        refreshUser,
        persistSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
