import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/auth.service';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null, // this will store the current accessToken
      isLoading: false,
      error: null,

      login: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.login(userData);
          // data contains { _id, name, email, role, accessToken }
          set({ 
            user: { _id: data._id, name: data.name, email: data.email, role: data.role }, 
            token: data.accessToken, 
            isLoading: false 
          });
          return data;
        } catch (error) {
          console.error('Login error detail:', error);
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'Lỗi kết nối server (Network Error)' 
          });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.register(userData);
          set({ 
            user: { _id: data._id, name: data.name, email: data.email, role: data.role }, 
            token: data.accessToken, 
            isLoading: false 
          });
          return data;
        } catch (error) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'Đăng ký thất bại' 
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error', error);
        } finally {
          set({ user: null, token: null, error: null });
          localStorage.removeItem('auth-storage');
        }
      },

      setToken: (token) => set({ token }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export default useAuthStore;
