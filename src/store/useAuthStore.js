import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../api/client';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post('/auth/login', { email, password });
          const { user, token } = response.data;
          set({ user, token, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          set({ 
            error: error.response?.data?.error || 'Login failed', 
            isLoading: false 
          });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post('/auth/register', userData);
          const { user, token } = response.data;
          set({ user, token, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          set({ 
            error: error.response?.data?.error || 'Registration failed', 
            isLoading: false 
          });
          throw error;
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        // Optionally notify backend if you add token invalidation later
      },

      fetchMe: async () => {
        if (!get().token) return;
        try {
          const response = await apiClient.get('/auth/me');
          set({ user: response.data.user });
        } catch (error) {
          console.error("Failed to fetch user profile", error);
          if (error.response?.status === 401) {
            get().logout();
          }
        }
      },

      updateUser: async (updates) => {
        try {
          await apiClient.put('/users/me', updates);
          get().fetchMe();
          return true;
        } catch (error) {
          console.error('Failed to update user', error);
          return false;
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
