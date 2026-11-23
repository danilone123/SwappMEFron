import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeAd } from 'react-native-google-mobile-ads';
import { getCachedNativeAd } from '../services/nativeAdCache';
import { canUseGoogleMobileAds, getGoogleMobileAds } from '../services/googleMobileAds';

/**
 * A 300px-tall native-ad feed slot. The ad object is cached by slot ID so
 * FlatList cell recycling does not request another ad for the same position.
 */
const AdContainer = ({
  slotId,
  unitId,
}: {
  slotId: string;
  unitId?: string;
}) => {
  const [nativeAd, setNativeAd] = useState<NativeAd | null>(null);

  const googleMobileAds = getGoogleMobileAds();

  useEffect(() => {
    if (!canUseGoogleMobileAds || !googleMobileAds) {
      return;
    }

    let isMounted = true;

    getCachedNativeAd(slotId, unitId)
      .then(ad => {
        if (isMounted) {
          setNativeAd(ad);
        }
      })
      .catch(error => console.warn('Unable to load native ad:', error));

    return () => {
      isMounted = false;
    };
  }, [googleMobileAds, slotId, unitId]);

  if (!canUseGoogleMobileAds || !googleMobileAds) {
    return null;
  }

  if (!nativeAd) {
    return <View style={styles.container} />;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = googleMobileAds;

  return (
    <NativeAdView nativeAd={nativeAd} style={styles.container}>
      <Text style={styles.adLabel}>Advertisement</Text>
      <NativeMediaView style={styles.media} resizeMode="cover" />
      <NativeAsset assetType={NativeAssetType.HEADLINE}>
        <Text numberOfLines={1} style={styles.headline}>
          {nativeAd.headline}
        </Text>
      </NativeAsset>
      <NativeAsset assetType={NativeAssetType.BODY}>
        <Text numberOfLines={1} style={styles.body}>
          {nativeAd.body}
        </Text>
      </NativeAsset>
      <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
        <View style={styles.callToAction}>
          <Text style={styles.callToActionText}>{nativeAd.callToAction}</Text>
        </View>
      </NativeAsset>
    </NativeAdView>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
    alignItems: 'center',
    padding: 12,
  },
  adLabel: {
    alignSelf: 'flex-start',
    color: '#8b8b8b',
    fontSize: 11,
    marginBottom: 6,
  },
  media: {
    width: '100%',
    height: 190,
    marginBottom: 8,
  },
  headline: {
    alignSelf: 'stretch',
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  body: {
    alignSelf: 'stretch',
    color: '#c7c7c7',
    fontSize: 12,
    marginTop: 2,
  },
  callToAction: {
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: '#652fe9',
    borderRadius: 4,
    marginTop: 8,
    paddingVertical: 6,
  },
  callToActionText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default AdContainer;
