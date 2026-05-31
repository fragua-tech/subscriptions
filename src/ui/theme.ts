import { MD3DarkTheme, MD3LightTheme, configureFonts } from 'react-native-paper';

const fontConfig = {
  displayLarge: { fontFamily: 'System', fontWeight: '700' as const, fontSize: 48, lineHeight: 56, letterSpacing: 0 },
  headlineMedium: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 26, lineHeight: 32, letterSpacing: 0 },
  titleLarge: { fontFamily: 'System', fontWeight: '600' as const, fontSize: 20, lineHeight: 26, letterSpacing: 0 },
  bodyLarge: { fontFamily: 'System', fontWeight: '400' as const, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  labelLarge: { fontFamily: 'System', fontWeight: '500' as const, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
};

// Tokens semánticos inspirados en el tema "light" / "dark" de daisyUI.
export const daisyTokens = {
  light: {
    primary: '#570DF8',
    secondary: '#F000B8',
    accent: '#37CDBE',
    neutral: '#3D4451',
    base100: '#FFFFFF',
    base200: '#F2F2F2',
    base300: '#E5E6E6',
    baseContent: '#1F2937',
    info: '#3ABFF8',
    success: '#36D399',
    warning: '#FBBD23',
    error: '#F87272',
  },
  dark: {
    primary: '#793EF9',
    secondary: '#F000B8',
    accent: '#37CDBE',
    neutral: '#2A2E37',
    base100: '#1D232A',
    base200: '#191E24',
    base300: '#15191E',
    baseContent: '#A6ADBA',
    info: '#3ABFF8',
    success: '#36D399',
    warning: '#FBBD23',
    error: '#F87272',
  },
};

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: daisyTokens.light.primary,
    primaryContainer: '#E0D4FE',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#1B0072',
    secondary: daisyTokens.light.secondary,
    secondaryContainer: '#FFD8F0',
    tertiary: daisyTokens.light.accent,
    tertiaryContainer: '#CFF3EF',
    error: daisyTokens.light.error,
    background: daisyTokens.light.base100,
    surface: daisyTokens.light.base100,
    surfaceVariant: daisyTokens.light.base200,
    onSurface: daisyTokens.light.baseContent,
    onSurfaceVariant: '#4B5563',
    outline: daisyTokens.light.base300,
  },
  fonts: configureFonts({ config: fontConfig }),
  roundness: 4, // daisyUI radius generoso
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: daisyTokens.dark.primary,
    primaryContainer: '#3A1F8A',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#E0D4FE',
    secondary: daisyTokens.dark.secondary,
    tertiary: daisyTokens.dark.accent,
    error: daisyTokens.dark.error,
    background: daisyTokens.dark.base100,
    surface: daisyTokens.dark.base200,
    surfaceVariant: daisyTokens.dark.base300,
    onSurface: daisyTokens.dark.baseContent,
    onSurfaceVariant: '#9CA3AF',
    outline: daisyTokens.dark.base300,
  },
  fonts: configureFonts({ config: fontConfig }),
  roundness: 4,
};

export type AppTheme = typeof lightTheme;

export const PALETTE = [
  '#E50914', // netflix red
  '#1DB954', // spotify green
  '#3B82F6', // azul
  '#F59E0B', // ámbar
  '#A855F7', // morado
  '#EC4899', // rosa
  '#14B8A6', // teal
  '#64748B', // slate
  '#0EA5E9', // sky
  '#F97316', // naranja
  '#84CC16', // lime
  '#EAB308', // yellow
];
