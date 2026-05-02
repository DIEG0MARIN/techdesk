import { create } from 'zustand';
import { authAPI } from '../api/client';

const useAuthStore = create((set, get) => ({
  // State
  user: null,
  accessToken: localStorage.getItem('access_token') || null,
  refreshToken: localStorage.getItem('refresh_token') || null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  isLoading: false,
  error: null,

  // Actions
  
  /**
   * Login con username/password
   */
  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login(username, password);
      
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      
      set({
        user: response.data.user,
        accessToken: response.data.access,
        refreshToken: response.data.refresh,
        isAuthenticated: true,
        isLoading: false,
      });
      
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Error al iniciar sesión';
      set({
        error: errorMsg,
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Logout
   */
  logout: async () => {
    try {
      const refreshToken = get().refreshToken;
      if (refreshToken) {
        await authAPI.logout(refreshToken);
      }
    } catch (error) {
      console.error('Error al logout:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },

  /**
   * Obtener perfil del usuario
   */
  getProfile: async () => {
    set({ isLoading: true });
    try {
      const response = await authAPI.getProfile();
      set({
        user: response.data,
        isLoading: false,
      });
      return response.data;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * Restaurar sesión (al cargar la app)
   */
  restoreSession: async () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const response = await authAPI.getProfile();
        set({
          user: response.data,
          isAuthenticated: true,
          accessToken: token,
        });
      } catch (error) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        set({
          isAuthenticated: false,
          accessToken: null,
        });
      }
    }
  },

  /**
   * Setear error
   */
  setError: (error) => set({ error }),

  /**
   * Limpiar error
   */
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
