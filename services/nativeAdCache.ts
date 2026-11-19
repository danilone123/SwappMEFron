import type { NativeAd } from 'react-native-google-mobile-ads';
import { getGoogleMobileAds } from './googleMobileAds';

const nativeAdCache = new Map<string, Promise<NativeAd>>();

/**
 * Gets the native ad assigned to a feed slot. Storing the promise means that
 * a remounted cell (or two cells mounting at once) shares the same ad request.
 */
export const getCachedNativeAd = (
  slotId: string,
  unitId?: string,
): Promise<NativeAd> => {
  const googleMobileAds = getGoogleMobileAds();
  if (!googleMobileAds) {
    return Promise.reject(new Error('Google Mobile Ads is unavailable in Expo Go.'));
  }

  const resolvedUnitId = unitId ?? googleMobileAds.TestIds.NATIVE;
  const cacheKey = `${resolvedUnitId}:${slotId}`;
  const cachedAd = nativeAdCache.get(cacheKey);

  if (cachedAd) {
    return cachedAd;
  }

  const adRequest = googleMobileAds.NativeAd.createForAdRequest(resolvedUnitId);
  nativeAdCache.set(cacheKey, adRequest);

  adRequest.catch(() => {
    // Do not cache failed requests: the next appearance of this slot can retry.
    if (nativeAdCache.get(cacheKey) === adRequest) {
      nativeAdCache.delete(cacheKey);
    }
  });

  return adRequest;
};
