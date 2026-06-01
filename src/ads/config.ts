import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Expo Go no incluye el módulo nativo de AdMob: en ese entorno los anuncios no
 * pueden cargarse y mostramos un placeholder. En un development build (EAS) sí.
 */
export const IS_EXPO_GO =
  Constants.appOwnership === 'expo' || Constants.executionEnvironment === 'storeClient';

/** Unidades de anuncio NATIVO de TEST de Google (no generan ingresos ni baneos). */
const TEST_NATIVE = Platform.select({
  ios: 'ca-app-pub-3940256099942544/3986624511',
  android: 'ca-app-pub-3940256099942544/2247696110',
  default: 'ca-app-pub-3940256099942544/2247696110',
})!;

/**
 * Pega aquí tu unidad de anuncio nativo REAL de AdMob cuando vayas a publicar.
 * Mientras esté vacío o en desarrollo se usan los IDs de test.
 */
const PROD_NATIVE = Platform.select({
  ios: '',
  android: '',
  default: '',
})!;

export const NATIVE_AD_UNIT_ID = __DEV__ || !PROD_NATIVE ? TEST_NATIVE : PROD_NATIVE;
