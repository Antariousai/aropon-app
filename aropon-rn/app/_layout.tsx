import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Platform, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  HindSiliguri_400Regular,
  HindSiliguri_500Medium,
  HindSiliguri_600SemiBold,
  HindSiliguri_700Bold,
} from '@expo-google-fonts/hind-siliguri';
import {
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import { AuthProvider } from '@/context/AuthContext';
import { RepositoryProvider } from '@/context/RepositoryContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppSplash } from '@/components/splash/AppSplash';
import { colors } from '@/constants/theme';
import { registerForPushNotifications } from '@/lib/notifications';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    HindSiliguri_400Regular,
    HindSiliguri_500Medium,
    HindSiliguri_600SemiBold,
    HindSiliguri_700Bold,
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      registerForPushNotifications().catch(() => {});
    }
  }, []);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <AuthProvider>
        <RepositoryProvider>
          <ToastProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="transaction" options={{ presentation: 'modal' }} />
              <Stack.Screen name="khata" options={{ presentation: 'card' }} />
              <Stack.Screen name="party/[id]" options={{ presentation: 'card' }} />
              <Stack.Screen name="party/new" options={{ presentation: 'modal' }} />
              <Stack.Screen name="product/new" options={{ presentation: 'modal' }} />
              <Stack.Screen name="product/[id]" options={{ presentation: 'card' }} />
              <Stack.Screen name="loan/new" options={{ presentation: 'modal' }} />
              <Stack.Screen name="loans" options={{ presentation: 'card' }} />
              <Stack.Screen name="reports" options={{ presentation: 'card' }} />
              <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
              <Stack.Screen name="settings" options={{ presentation: 'card' }} />
              <Stack.Screen name="profile" options={{ presentation: 'card' }} />
              <Stack.Screen name="learning" options={{ presentation: 'card' }} />
              <Stack.Screen name="help" options={{ presentation: 'card' }} />
              <Stack.Screen name="backup" options={{ presentation: 'card' }} />
              <Stack.Screen name="staff" options={{ presentation: 'card' }} />
            </Stack>
            {showSplash ? <AppSplash onFinish={() => setShowSplash(false)} /> : null}
          </ToastProvider>
        </RepositoryProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
