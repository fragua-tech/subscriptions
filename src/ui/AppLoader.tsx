import React, { useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, Animated, Easing, useColorScheme, ActivityIndicator } from 'react-native';
import { fontFamily } from './theme';

const LOGO = require('../../assets/splash-icon.png');

/**
 * Pantalla de carga con marca. Mismo fondo que el splash nativo para que el
 * relevo splash → JS sea imperceptible (en vez del spinner genérico tipo Expo).
 */
export function AppLoader() {
  const dark = useColorScheme() === 'dark';
  const bg = dark ? '#0C1030' : '#4F46E5';
  const pulse = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, [pulse, fade]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });
  const glow = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.32] });

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <Animated.View style={{ opacity: fade, alignItems: 'center' }}>
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.halo, { opacity: glow, transform: [{ scale }] }]} />
          <Animated.Image source={LOGO} style={[styles.logo, { transform: [{ scale }] }]} resizeMode="contain" />
        </View>
        <Text style={styles.name}>Subs</Text>
        <Text style={styles.tagline}>tus suscripciones, claras</Text>
      </Animated.View>
      <ActivityIndicator color="rgba(255,255,255,0.85)" style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#FFFFFF' },
  logo: { width: 120, height: 120 },
  name: { color: '#FFFFFF', fontFamily: fontFamily.extrabold, fontSize: 30, marginTop: 18, letterSpacing: 0.5 },
  tagline: { color: 'rgba(255,255,255,0.75)', fontFamily: fontFamily.medium, fontSize: 14, marginTop: 4 },
  spinner: { position: 'absolute', bottom: 64 },
});
