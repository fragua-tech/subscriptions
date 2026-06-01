import React, { useCallback, useEffect } from 'react';
import { useColorScheme, View } from 'react-native';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { lightTheme, darkTheme, fontFamily } from '@/ui/theme';
import { DbBootstrap } from '@/ui/DbBootstrap';
import { useSettingsStore } from '@/stores/settingsStore';
import { IS_EXPO_GO } from '@/ads/config';

SplashScreen.preventAutoHideAsync().catch(() => {});

/* Inicializa el SDK de AdMob una sola vez (omitido en Expo Go, sin módulo nativo). */
function initAds() {
  if (IS_EXPO_GO) return;
  try {
    require('react-native-google-mobile-ads').default().initialize();
  } catch {
    /* sin módulo nativo */
  }
}

function ThemedStack() {
  const scheme = useColorScheme();
  const mode = useSettingsStore((s) => s.themeMode);
  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';
  const theme = isDark ? darkTheme : lightTheme;
  return (
    <PaperProvider theme={theme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          headerStyle: { backgroundColor: theme.colors.background },
          headerShadowVisible: false,
          headerTintColor: theme.colors.primary,
          headerTitleStyle: { color: theme.colors.onSurface, fontFamily: fontFamily.bold, fontSize: 18 },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="subscription/new"
          options={{ headerShown: true, title: 'Nueva suscripción', presentation: 'modal' }}
        />
        <Stack.Screen name="subscription/[id]" options={{ headerShown: true, title: 'Suscripción' }} />
      </Stack>
    </PaperProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fontFamily.regular]: PlusJakartaSans_400Regular,
    [fontFamily.medium]: PlusJakartaSans_500Medium,
    [fontFamily.semibold]: PlusJakartaSans_600SemiBold,
    [fontFamily.bold]: PlusJakartaSans_700Bold,
    [fontFamily.extrabold]: PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    initAds();
  }, []);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  const onLayout = useCallback(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayout}>
      <SafeAreaProvider>
        <DbBootstrap>
          <ThemedStack />
        </DbBootstrap>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
