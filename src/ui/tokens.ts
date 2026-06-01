import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';
import type { AppColors } from './theme';

/** Escala de espaciado base 4. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

/** Radios — formas suaves y redondeadas. */
export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
};

/** Gradiente índigo→periwinkle de la tarjeta héroe, por modo. */
export const heroGradient = (dark: boolean): [string, string, string] =>
  dark ? ['#3B2E9E', '#4F46E5', '#6D5DF6'] : ['#4F46E5', '#6366F1', '#8B7CF6'];

/** Gradiente del acento (cian). */
export const accentGradient = (dark: boolean): [string, string] =>
  dark ? ['#0E7490', '#22D3EE'] : ['#06B6D4', '#22D3EE'];

/**
 * Sombra suave tintada de índigo. Nivel 0–3.
 * En oscuro las sombras se atenúan (poco contraste) y subimos elevación Android.
 */
export function softShadow(level: 0 | 1 | 2 | 3, dark = false): ViewStyle {
  if (level === 0) return {};
  const ios: ViewStyle[] = [
    {},
    { shadowOpacity: dark ? 0.35 : 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    { shadowOpacity: dark ? 0.45 : 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
    { shadowOpacity: dark ? 0.55 : 0.16, shadowRadius: 30, shadowOffset: { width: 0, height: 14 } },
  ];
  const shadowColor = dark ? '#000000' : '#4F46E5';
  return (
    Platform.select<ViewStyle>({
      ios: { shadowColor, ...ios[level] },
      android: { elevation: level * 3, shadowColor },
      default: {},
    }) ?? {}
  );
}

/** Convierte un hex (#RGB o #RRGGBB) a rgba con alpha. Útil para tintes suaves. */
export function withAlpha(hex: string, alpha: number): string {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Devuelve el color "soft" de fondo y el color sólido para un estado semántico. */
export function tone(c: AppColors, kind: 'success' | 'warning' | 'error' | 'info' | 'accent') {
  switch (kind) {
    case 'success': return { bg: c.successSoft, fg: c.success };
    case 'warning': return { bg: c.warningSoft, fg: c.warning };
    case 'error': return { bg: c.errorSoft, fg: c.error };
    case 'info': return { bg: c.infoSoft, fg: c.info };
    case 'accent': return { bg: c.infoSoft, fg: c.accent };
  }
}
