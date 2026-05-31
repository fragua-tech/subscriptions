import React from 'react';
import { useColorScheme } from 'react-native';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { lightTheme, darkTheme } from '@/ui/theme';
import { DbBootstrap } from '@/ui/DbBootstrap';
import { useSettingsStore } from '@/stores/settingsStore';

function ThemedStack() {
  const scheme = useColorScheme();
  const mode = useSettingsStore((s) => s.themeMode);
  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';
  const theme = isDark ? darkTheme : lightTheme;
  return (
    <PaperProvider theme={theme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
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
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <DbBootstrap>
          <ThemedStack />
        </DbBootstrap>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
