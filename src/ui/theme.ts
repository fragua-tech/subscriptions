import { MD3DarkTheme, MD3LightTheme, configureFonts, useTheme } from 'react-native-paper';

/* -------------------------------------------------------------------------- */
/*  Tipografía — Plus Jakarta Sans (redondeada, premium y amigable)           */
/* -------------------------------------------------------------------------- */

export const fontFamily = {
  regular: 'Jakarta-Regular',
  medium: 'Jakarta-Medium',
  semibold: 'Jakarta-SemiBold',
  bold: 'Jakarta-Bold',
  extrabold: 'Jakarta-ExtraBold',
};

const fontConfig = {
  displayLarge: { fontFamily: fontFamily.extrabold, fontWeight: '800' as const, fontSize: 44, lineHeight: 50, letterSpacing: -0.5 },
  displayMedium: { fontFamily: fontFamily.extrabold, fontWeight: '800' as const, fontSize: 36, lineHeight: 42, letterSpacing: -0.5 },
  displaySmall: { fontFamily: fontFamily.bold, fontWeight: '700' as const, fontSize: 30, lineHeight: 36, letterSpacing: -0.3 },
  headlineLarge: { fontFamily: fontFamily.bold, fontWeight: '700' as const, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  headlineMedium: { fontFamily: fontFamily.bold, fontWeight: '700' as const, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  headlineSmall: { fontFamily: fontFamily.bold, fontWeight: '700' as const, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  titleLarge: { fontFamily: fontFamily.bold, fontWeight: '700' as const, fontSize: 19, lineHeight: 25, letterSpacing: -0.1 },
  titleMedium: { fontFamily: fontFamily.semibold, fontWeight: '600' as const, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  titleSmall: { fontFamily: fontFamily.semibold, fontWeight: '600' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  bodyLarge: { fontFamily: fontFamily.regular, fontWeight: '400' as const, fontSize: 16, lineHeight: 23, letterSpacing: 0 },
  bodyMedium: { fontFamily: fontFamily.regular, fontWeight: '400' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  bodySmall: { fontFamily: fontFamily.regular, fontWeight: '400' as const, fontSize: 12, lineHeight: 17, letterSpacing: 0.1 },
  labelLarge: { fontFamily: fontFamily.semibold, fontWeight: '600' as const, fontSize: 14, lineHeight: 19, letterSpacing: 0.1 },
  labelMedium: { fontFamily: fontFamily.semibold, fontWeight: '600' as const, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  labelSmall: { fontFamily: fontFamily.semibold, fontWeight: '600' as const, fontSize: 11, lineHeight: 15, letterSpacing: 0.5 },
};

/* -------------------------------------------------------------------------- */
/*  Paleta — "Índigo medianoche" con acento cian eléctrico                    */
/* -------------------------------------------------------------------------- */

const lightColors = {
  primary: '#4F46E5',          // índigo profundo
  primaryDeep: '#4338CA',
  primaryBright: '#6366F1',
  periwinkle: '#818CF8',
  accent: '#06B6D4',           // cian eléctrico
  accentBright: '#22D3EE',
  onAccent: '#04212B',

  background: '#F4F5FB',        // aireado con tinte índigo
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceVariant: '#ECEEFB',    // relleno suave índigo
  surfaceSunken: '#E7E9F7',

  text: '#1B1A38',             // casi negro tintado de índigo
  textMuted: '#6A6F94',
  textFaint: '#9499BC',
  onPrimary: '#FFFFFF',
  hairline: '#E6E8F6',

  success: '#10B981',
  successSoft: '#D6F5EA',
  warning: '#F59E0B',
  warningSoft: '#FCEFD3',
  error: '#F43F5E',
  errorSoft: '#FCE0E6',
  info: '#06B6D4',
  infoSoft: '#D2F1F7',
};

const darkColors: typeof lightColors = {
  primary: '#8B93FF',
  primaryDeep: '#6366F1',
  primaryBright: '#A5B0FF',
  periwinkle: '#A5B0FF',
  accent: '#34E0F0',
  accentBright: '#67E8F9',
  onAccent: '#04212B',

  background: '#0C1030',        // medianoche índigo real
  surface: '#161B3D',
  surfaceElevated: '#1C2247',
  surfaceVariant: '#232A55',
  surfaceSunken: '#0E1234',

  text: '#EEF0FE',
  textMuted: '#A2A8D2',
  textFaint: '#6E75A3',
  onPrimary: '#0C1030',
  hairline: '#2C3366',

  success: '#34D399',
  successSoft: '#11342B',
  warning: '#FBBF24',
  warningSoft: '#3A2E12',
  error: '#FB7185',
  errorSoft: '#3A1B26',
  info: '#34E0F0',
  infoSoft: '#0C2E38',
};

export type AppColors = typeof lightColors;

function build(base: typeof MD3LightTheme, c: AppColors) {
  return {
    ...base,
    colors: {
      ...base.colors,
      // tokens propios accesibles vía useAppTheme().colors.*
      ...c,
      // mapeo a los slots que usa react-native-paper internamente
      onPrimary: c.onPrimary,
      primaryContainer: c.surfaceVariant,
      onPrimaryContainer: c.primary,
      secondary: c.periwinkle,
      tertiary: c.accent,
      onSurface: c.text,
      onSurfaceVariant: c.textMuted,
      outline: c.hairline,
      outlineVariant: c.hairline,
      elevation: { ...base.colors.elevation, level0: 'transparent', level1: c.surface, level2: c.surfaceElevated },
    },
    fonts: configureFonts({ config: fontConfig }),
    roundness: 16,
  };
}

export const lightTheme = build(MD3LightTheme, lightColors);
export const darkTheme = build(MD3DarkTheme, darkColors);

export type AppTheme = typeof lightTheme;

/** useTheme tipado con nuestros tokens propios. */
export const useAppTheme = () => useTheme<AppTheme>();

/** Compat: algunos componentes usaban daisyTokens.{light,dark}. */
export const daisyTokens = { light: lightColors, dark: darkColors };

/* -------------------------------------------------------------------------- */
/*  Paleta de colores para identificar suscripciones                          */
/* -------------------------------------------------------------------------- */

export const PALETTE = [
  '#6366F1', // indigo
  '#06B6D4', // cyan
  '#E50914', // netflix red
  '#1DB954', // spotify green
  '#F59E0B', // ámbar
  '#A855F7', // morado
  '#EC4899', // rosa
  '#14B8A6', // teal
  '#0EA5E9', // sky
  '#F97316', // naranja
  '#84CC16', // lime
  '#64748B', // slate
];
