import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

const isSecureStoreAvailable = Platform.OS === 'ios' || Platform.OS === 'android';

export const tokenStorage = {
  async getToken(): Promise<string | null> {
    try {
      if (isSecureStoreAvailable) {
        return await SecureStore.getItemAsync(TOKEN_KEY);
      } else {
        return await AsyncStorage.getItem(TOKEN_KEY);
      }
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  async setToken(token: string | null | undefined): Promise<void> {
    try {
      // Ensure token is a string
      const tokenString = token ? String(token) : '';
      
      if (!tokenString) {
        console.warn('Empty token provided to setToken');
        return;
      }

      if (isSecureStoreAvailable) {
        await SecureStore.setItemAsync(TOKEN_KEY, tokenString);
      } else {
        await AsyncStorage.setItem(TOKEN_KEY, tokenString);
      }
    } catch (error) {
      console.error('Error setting token:', error);
    }
  },

  async removeToken(): Promise<void> {
    try {
      if (isSecureStoreAvailable) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } else {
        await AsyncStorage.removeItem(TOKEN_KEY);
      }
    } catch (error) {
      console.error('Error removing token:', error);
    }
  },

  async setUser(user: any): Promise<void> {
    try {
      if (!user) {
        console.warn('Empty user provided to setUser');
        return;
      }

      const userData = JSON.stringify(user);
      
      if (isSecureStoreAvailable) {
        await SecureStore.setItemAsync(USER_KEY, userData);
      } else {
        await AsyncStorage.setItem(USER_KEY, userData);
      }
    } catch (error) {
      console.error('Error setting user:', error);
    }
  },

  async getUser(): Promise<any | null> {
    try {
      let userData: string | null;
      if (isSecureStoreAvailable) {
        userData = await SecureStore.getItemAsync(USER_KEY);
      } else {
        userData = await AsyncStorage.getItem(USER_KEY);
      }
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  async removeUser(): Promise<void> {
    try {
      if (isSecureStoreAvailable) {
        await SecureStore.deleteItemAsync(USER_KEY);
      } else {
        await AsyncStorage.removeItem(USER_KEY);
      }
    } catch (error) {
      console.error('Error removing user:', error);
    }
  }
};