import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth, useAuthListener } from '@/src/features/auth/hooks';

export default function RootLayout() {
  useAuthListener();
  const { isAuthenticated, isInitializing } = useAuth();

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
        {/* Signed-out users can only reach the auth flow. */}
        <Stack.Protected guard={!isAuthenticated} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Signed-in users can only reach the app. */}
        <Stack.Protected guard={isAuthenticated} redirectTo="/welcome">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="scanner/text" options={{ headerShown: true, title: 'Scan Text' }} />
          <Stack.Screen name="scanner/image" options={{ headerShown: true, title: 'Scan Image' }} />
          <Stack.Screen name="scanner/url" options={{ headerShown: true, title: 'Scan URL' }} />
          <Stack.Screen
            name="investigation/[id]"
            options={{ headerShown: true, title: 'Investigation' }}
          />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
