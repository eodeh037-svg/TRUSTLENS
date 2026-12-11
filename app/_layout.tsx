import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { selectAuthStatus, useAuthStore } from '@/src/features/auth/store/auth.store';
import { auth } from '@/src/services/firebase/firebase.config';

export default function RootLayout() {
  const status = useAuthStore(selectAuthStatus);
  const setUser = useAuthStore((state) => state.setUser);
  const setStatus = useAuthStore((state) => state.setStatus);
  const setError = useAuthStore((state) => state.setError);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(
          firebaseUser
            ? {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
              }
            : null
        );
        setStatus(firebaseUser ? 'authenticated' : 'unauthenticated');
        setError(null);
      },
      (error) => {
        setUser(null);
        setError(error.message);
        setStatus('unauthenticated');
      }
    );

    return unsubscribe;
  }, [setError, setStatus, setUser]);

  const isAuthenticated = status === 'authenticated';
  const isInitializing = status === 'idle' || status === 'loading';

  if (isInitializing) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-[#0B0B2F]">
          <ActivityIndicator color="#6C4DFF" size="large" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!isAuthenticated} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated} redirectTo="/welcome">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="scanner/text" />
          <Stack.Screen name="scanner/image" />
          <Stack.Screen name="scanner/url" />
          <Stack.Screen name="investigation/[id]" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
