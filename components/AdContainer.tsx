import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';

/**
 * A 300px-tall feed slot for a Google Mobile Ads medium rectangle banner.
 * Pass the production Android banner unit ID before releasing the app.
 */
const AdContainer = ({ unitId = TestIds.BANNER }: { unitId?: string }) => (
  <View style={styles.container}>
    <BannerAd
      unitId={unitId}
      size={BannerAdSize.MEDIUM_RECTANGLE}
      onAdFailedToLoad={error =>
        console.warn('Unable to load banner ad:', error)
      }
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AdContainer;
