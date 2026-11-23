import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type * as GoogleMobileAds from 'react-native-google-mobile-ads';

type GoogleMobileAdsModule = typeof GoogleMobileAds;

// Expo Go doesn't bundle react-native-google-mobile-ads. Keep the require
// behind this check so the rest of the app can be previewed in Expo Go.
export const canUseGoogleMobileAds =
  Platform.OS !== 'web' && Constants.executionEnvironment !== 'storeClient';

let cachedModule: GoogleMobileAdsModule | null | undefined;

export const getGoogleMobileAds = (): GoogleMobileAdsModule | null => {
  if (!canUseGoogleMobileAds) {
    return null;
  }

  if (cachedModule === undefined) {
    cachedModule = require('react-native-google-mobile-ads') as GoogleMobileAdsModule;
  }

  return cachedModule;
};
