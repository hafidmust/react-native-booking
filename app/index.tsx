import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '../src/store/authStore';

export default function IndexScreen() {
  const { token, isLoading, checkAuthStatus } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        console.log('🚀 Starting auth initialization...');
        await checkAuthStatus();
      } catch (error) {
        console.error('Error checking auth status:', error);
      } finally {
        setIsInitializing(false);
      }
    };
    
    initAuth();
  }, [checkAuthStatus]);

  useEffect(() => {
    console.log('Auth state changed:', { token: !!token, isLoading, isInitializing });
    
    if (!isInitializing && !isLoading) {
      if (token) {
        console.log('Redirecting to main tabs');
        router.replace('/(main)/(tabs)/');
      } else {
        console.log('Redirecting to login');
        router.replace('/(auth)/login');
      }
    }
  }, [token, isLoading, isInitializing]);

  if (isInitializing || isLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
        <Text style={styles.debugText}>Checking authentication...</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  debugText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
});