import React, { useEffect, useState } from 'react';
import { View, Image, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { SoftCard, Pill } from '@/ui/primitives';
import { space, radius, withAlpha } from '@/ui/tokens';
import { IS_EXPO_GO, NATIVE_AD_UNIT_ID } from './config';

/* Carga perezosa del módulo nativo: nunca se ejecuta en Expo Go. */
let GMA: any = null;
if (!IS_EXPO_GO) {
  try {
    GMA = require('react-native-google-mobile-ads');
  } catch {
    GMA = null;
  }
}

interface Props {
  style?: StyleProp<ViewStyle>;
}

export function NativeAdCard({ style }: Props) {
  const t = useAppTheme();
  const [nativeAd, setNativeAd] = useState<any>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!GMA?.NativeAd) return;
    let mounted = true;
    GMA.NativeAd.createForAdRequest(NATIVE_AD_UNIT_ID, {
      aspectRatio: GMA.NativeMediaAspectRatio?.LANDSCAPE,
    })
      .then((ad: any) => {
        if (mounted) setNativeAd(ad);
        else ad.destroy?.();
      })
      .catch(() => {
        if (mounted) setFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => () => nativeAd?.destroy?.(), [nativeAd]);

  // Sin módulo nativo (Expo Go) o cargando → placeholder. Si falló, no ocupar espacio.
  if (!GMA || !nativeAd) {
    if (failed) return null;
    return <PlaceholderAd expoGo={!GMA} style={style} />;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = GMA;

  return (
    <SoftCard elevation={1} style={style}>
      <NativeAdView nativeAd={nativeAd}>
        <View style={styles.header}>
          {nativeAd.icon ? (
            <NativeAsset assetType={NativeAssetType.ICON}>
              <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
            </NativeAsset>
          ) : (
            <View style={[styles.icon, { backgroundColor: withAlpha(t.colors.primary, 0.12), alignItems: 'center', justifyContent: 'center' }]}>
              <MCI name="bullhorn-variant" size={22} color={t.colors.primary} />
            </View>
          )}
          <View style={{ flex: 1, marginLeft: space.md }}>
            <NativeAsset assetType={NativeAssetType.HEADLINE}>
              <Text numberOfLines={1} style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 16 }}>
                {nativeAd.headline}
              </Text>
            </NativeAsset>
            {nativeAd.advertiser || nativeAd.store ? (
              <NativeAsset assetType={nativeAd.advertiser ? NativeAssetType.ADVERTISER : NativeAssetType.STORE}>
                <Text numberOfLines={1} style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 13 }}>
                  {nativeAd.advertiser ?? nativeAd.store}
                </Text>
              </NativeAsset>
            ) : null}
          </View>
          <Pill label="Ad" bg={withAlpha(t.colors.warning, t.dark ? 0.22 : 0.16)} fg={t.colors.warning} />
        </View>

        <NativeMediaView resizeMode="cover" style={styles.media} />

        {nativeAd.body ? (
          <NativeAsset assetType={NativeAssetType.BODY}>
            <Text numberOfLines={2} style={{ color: t.colors.textMuted, fontFamily: fontFamily.regular, fontSize: 13, marginTop: space.md }}>
              {nativeAd.body}
            </Text>
          </NativeAsset>
        ) : null}

        {nativeAd.callToAction ? (
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <View style={[styles.cta, { backgroundColor: t.colors.primary }]}>
              <Text style={{ color: t.colors.onPrimary, fontFamily: fontFamily.bold, fontSize: 14 }}>{nativeAd.callToAction}</Text>
            </View>
          </NativeAsset>
        ) : null}
      </NativeAdView>
    </SoftCard>
  );
}

/* Placeholder visible en Expo Go o mientras carga el anuncio. */
function PlaceholderAd({ expoGo, style }: { expoGo: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useAppTheme();
  return (
    <SoftCard elevation={1} style={style}>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: withAlpha(t.colors.primary, 0.12), alignItems: 'center', justifyContent: 'center' }]}>
          <MCI name="bullhorn-variant-outline" size={22} color={t.colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: space.md }}>
          <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 15 }}>Espacio para anuncio</Text>
          <Text numberOfLines={1} style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 12 }}>
            {expoGo ? 'Visible en el build nativo (no en Expo Go)' : 'Cargando anuncio…'}
          </Text>
        </View>
        <Pill label="Ad" bg={withAlpha(t.colors.warning, t.dark ? 0.22 : 0.16)} fg={t.colors.warning} />
      </View>
      <View style={[styles.media, { backgroundColor: t.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }]}>
        <MCI name="image-outline" size={28} color={t.colors.textFaint} />
      </View>
    </SoftCard>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 44, height: 44, borderRadius: 14 },
  media: { height: 150, borderRadius: radius.md, marginTop: space.md, overflow: 'hidden' },
  cta: { alignSelf: 'flex-start', marginTop: space.md, paddingHorizontal: space.xl, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
