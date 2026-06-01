import React from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle, StyleProp, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme, fontFamily } from './theme';
import { radius, space, softShadow, heroGradient } from './tokens';

/* --------------------------------- SoftCard -------------------------------- */

interface SoftCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevation?: 0 | 1 | 2 | 3;
  padded?: boolean;
}

export function SoftCard({ children, style, onPress, elevation = 1, padded = true }: SoftCardProps) {
  const t = useAppTheme();
  const body = (
    <View
      style={[
        {
          backgroundColor: t.colors.surface,
          borderRadius: radius.lg,
          borderWidth: t.dark ? 1 : 0,
          borderColor: t.colors.hairline,
          padding: padded ? space.lg : 0,
        },
        softShadow(elevation, t.dark),
        style,
      ]}
    >
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
      {body}
    </Pressable>
  );
}

/* ------------------------------- GradientHero ------------------------------ */

export function GradientHero({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useAppTheme();
  return (
    <LinearGradient
      colors={heroGradient(t.dark)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ borderRadius: radius.xl, padding: space.xxl, overflow: 'hidden' }, softShadow(2, t.dark), style]}
    >
      {/* halo decorativo */}
      <View pointerEvents="none" style={styles.halo} />
      <View pointerEvents="none" style={styles.haloSm} />
      {children}
    </LinearGradient>
  );
}

/* ---------------------------------- Pill ----------------------------------- */

export function Pill({ label, bg, fg, icon }: { label: string; bg: string; fg: string; icon?: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <MCI name={icon as any} size={13} color={fg} style={{ marginRight: 4 }} /> : null}
      <Text style={{ color: fg, fontFamily: fontFamily.bold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

/* -------------------------------- IconBadge -------------------------------- */

export function IconBadge({ icon, color, bg, size = 44 }: { icon: string; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <MCI name={icon as any} size={size * 0.5} color={color} />
    </View>
  );
}

/* ------------------------------ SectionHeader ------------------------------ */

export function SectionHeader({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  const t = useAppTheme();
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase' }}>
        {title}
      </Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: t.colors.primary, fontFamily: fontFamily.semibold, fontSize: 14 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* -------------------------------- Segmented -------------------------------- */

export interface SegOption<T extends string> { value: T; label: string; icon?: string }

export function Segmented<T extends string>({ options, value, onChange, style }: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useAppTheme();
  return (
    <View style={[styles.segWrap, { backgroundColor: t.colors.surfaceVariant }, style]}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable key={opt.value} onPress={() => onChange(opt.value)} style={styles.segItem}>
            <View style={[styles.segPill, active && { backgroundColor: t.colors.surface }, active && softShadow(1, t.dark)]}>
              {opt.icon ? (
                <MCI name={opt.icon as any} size={15} color={active ? t.colors.primary : t.colors.textMuted} style={{ marginRight: 5 }} />
              ) : null}
              <Text style={{ color: active ? t.colors.primary : t.colors.textMuted, fontFamily: active ? fontFamily.bold : fontFamily.semibold, fontSize: 14 }}>
                {opt.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', top: -60, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.13)' },
  haloSm: { position: 'absolute', bottom: -50, left: -30, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.08)' },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm },
  segWrap: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1 },
  segPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: radius.pill },
});
