import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { radius, softShadow, withAlpha, space } from '@/ui/tokens';

const TABS: Record<string, { label: string; active: string; inactive: string }> = {
  index: { label: 'Resumen', active: 'view-dashboard', inactive: 'view-dashboard-outline' },
  subscriptions: { label: 'Suscripciones', active: 'credit-card-multiple', inactive: 'credit-card-multiple-outline' },
  insights: { label: 'Análisis', active: 'chart-box', inactive: 'chart-box-outline' },
  settings: { label: 'Ajustes', active: 'cog', inactive: 'cog-outline' },
};

function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const t = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom || space.md }]} pointerEvents="box-none">
      <View style={[styles.bar, { backgroundColor: t.colors.surfaceElevated, borderColor: t.colors.hairline, borderWidth: t.dark ? 1 : 0 }, softShadow(3, t.dark)]}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name];
          if (!meta) return null;
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable key={route.key} onPress={onPress} style={styles.item}>
              <View style={[styles.pill, focused && { backgroundColor: withAlpha(t.colors.primary, t.dark ? 0.22 : 0.12) }]}>
                <MCI name={(focused ? meta.active : meta.inactive) as any} size={23} color={focused ? t.colors.primary : t.colors.textFaint} />
              </View>
              <Text style={{ color: focused ? t.colors.primary : t.colors.textFaint, fontFamily: focused ? fontFamily.bold : fontFamily.semibold, fontSize: 11, marginTop: 2 }}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="subscriptions" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg },
  bar: { flexDirection: 'row', borderRadius: radius.xl, paddingVertical: 10, paddingHorizontal: space.sm },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { paddingHorizontal: 18, paddingVertical: 5, borderRadius: radius.pill },
});
