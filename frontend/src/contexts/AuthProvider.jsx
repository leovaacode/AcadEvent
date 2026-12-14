import {
  useState,
  useEffect,
  useCallback,
} from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { AuthContext } from './AuthContext';

import {
  login as loginRequest,
  register as registerRequest,
  getCurrentUser,
} from '@/services/auth.service';

import {
  getToken,
  setToken,
  removeToken,
} from '@/utils/auth.storage';

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        if (!getToken()) return;

        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    initializeAuth();

    window.addEventListener(
      'acadevent:unauthorized',
      logout,
    );

    return () => {
      active = false;

      window.removeEventListener(
        'acadevent:unauthorized',
        logout,
      );
    };
  }, [logout]);

  async function login(credentials) {
    const response = await loginRequest(credentials);

    if (!response.token) {
      throw new Error('Token de autenticação não recebido.');
    }

    queryClient.clear();
    setToken(response.token);

    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      logout();
      throw error;
    }
  }

  async function register(userData) {
    await registerRequest(userData);

    return login({
      email: userData.email,
      password: userData.password,
    });
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}