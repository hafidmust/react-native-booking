import { create } from 'zustand';
import { AuthState, LoginCredentials, RegisterCredentials } from '../types/auth';
import { tokenStorage } from '../services/storage';
import { apiService } from '../services/api';

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,

  login: async (credentials: LoginCredentials) => {
    try {
      console.log('🔐 Setting loading state...');
      set({ isLoading: true });
      
      console.log('📡 Calling API login...');
      const response = await apiService.login(credentials);
      console.log('📡 API response received:', { hasToken: !!response.accessToken, hasUser: !!response.user });
      
      console.log('💾 Storing token and user...');
      await tokenStorage.setToken(response.accessToken);
      await tokenStorage.setUser(response.user);
      
      console.log('✅ Setting authenticated state...');
      set({ 
        user: response.user, 
        token: response.accessToken, 
        isLoading: false 
      });
    } catch (error) {
      console.error('❌ Login error in store:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (credentials: RegisterCredentials) => {
    try {
      set({ isLoading: true });
      const response = await apiService.register(credentials);
      
      await tokenStorage.setToken(response.accessToken);
      await tokenStorage.setUser(response.user);
      
      set({ 
        user: response.user, 
        token: response.accessToken, 
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    await tokenStorage.removeToken();
    await tokenStorage.removeUser();
    set({ user: null, token: null, isLoading: false });
  },

  checkAuthStatus: async () => {
    try {
      console.log('🔍 Checking auth status...');
      set({ isLoading: true });
      
      const token = await tokenStorage.getToken();
      const user = await tokenStorage.getUser();
      
      console.log('📦 Retrieved from storage:', { hasToken: !!token, hasUser: !!user });
      
      if (token && user) {
        console.log('✅ User authenticated, setting state');
        set({ token, user, isLoading: false });
      } else {
        console.log('❌ No valid auth data, clearing state');
        set({ token: null, user: null, isLoading: false });
      }
    } catch (error) {
      console.error('🚨 Error in checkAuthStatus:', error);
      set({ token: null, user: null, isLoading: false });
    }
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),
}));