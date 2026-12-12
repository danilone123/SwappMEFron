import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import ExpoCropper from '../components/ExpoCropper';
import ImageGallery, { GalleryItem } from '../components/ImageGallery';

const { width } = Dimensions.get('window');
const CROP_AREA_WIDTH = width;
const CROP_AREA_HEIGHT = width * 0.8;

type CapturedImage = { uri: string };

export type GalleryParamList = {
  Gallery: { selectedImageId?: string } | undefined;
  ImageCrop: { imageSelected: MediaLibrary.Asset | CapturedImage };
  ItemForm: { imageUri?: string; selectedImageId?: string; type?: string; fileName?: string; returnToTab?: 'Home' | 'Portal' } | undefined;
};

type Props = NativeStackScreenProps<GalleryParamList, 'Gallery'>;

const GalleryScreen: React.FC<Props> = ({ navigation, route }) => {
  const [data, setData] = useState<MediaLibrary.Asset[]>([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [imageSelected, setImageSelected] = useState<MediaLibrary.Asset | CapturedImage | null>(null);

  const requestPermissions = useCallback(async () => {
    setIsGalleryLoading(true);
    setLoadError(null);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        setLoadError('Permite el acceso a tus fotos para seleccionar una imagen.');
        return;
      }

      const media = await MediaLibrary.getAssetsAsync({
        first: 200,
        mediaType: MediaLibrary.MediaType.photo,
        sortBy: [MediaLibrary.SortBy.default],
      });
      // Resolve Photos-library URIs on iOS so the preview can read them.
      const assets = Platform.OS === 'ios'
        ? await Promise.all(media.assets.map(async asset => {
            const info = await MediaLibrary.getAssetInfoAsync(asset);
            return { ...asset, uri: info.localUri ?? asset.uri };
          }))
        : media.assets;

      setData(assets);
      if (assets.length > 0) {
        const selectedAsset = assets.find(asset => asset.id === route.params?.selectedImageId) ?? assets[0];
        setImageSelected(selectedAsset);
        setSelectedId(selectedAsset.id);
      }
    } catch (error) {
      console.warn('Unable to load photos:', error);
      setLoadError('No se pudieron cargar tus fotos. Inténtalo nuevamente.');
    } finally {
      setIsGalleryLoading(false);
    }
  }, [route.params?.selectedImageId]);

  useEffect(() => {
    requestPermissions();
  }, [requestPermissions]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Selecciona una foto',
      headerStyle: { backgroundColor: '#FFFEFA' },
      headerTintColor: '#112A2A',
      headerShadowVisible: false,
      /* headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            if (imageSelected) navigation.popTo('ItemForm', { imageUri: imageSelected.uri }, { merge: true });
          }}
          disabled={!imageSelected || isGalleryLoading}
          accessibilityRole="button"
          accessibilityState={{ disabled: !imageSelected || isGalleryLoading }}
        >
          <Text style={[styles.next, (!imageSelected || isGalleryLoading) && styles.nextDisabled]}>
            Siguiente
          </Text>
        </TouchableOpacity>
      ), */
    });
  }, [navigation, imageSelected, isGalleryLoading]);

  return (
    <View style={styles.container}>
      {isGalleryLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#FF705E" />
          <Text style={styles.stateText}>Cargando tus fotos...</Text>
        </View>
      ) : (
        <>
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>CREA TU PUBLICACIÓN</Text>
            <Text style={styles.title}>Elige una buena foto.</Text>
            <Text style={styles.subtitle}>Muestra tu artículo para que otros puedan descubrirlo.</Text>
          </View>
          <View style={styles.preview}>
            {imageSelected ? (
              <ExpoCropper
                uri={imageSelected.uri}
                cropWidth={CROP_AREA_WIDTH}
                cropHeight={CROP_AREA_HEIGHT}
                onCropped={uri => setImageSelected({ uri })}
              />
            ) : (
              <View style={styles.emptyPreview}>
                <Feather name="image" size={28} color="#78988A" />
                <Text style={styles.emptyText}>{loadError || 'No encontramos fotos en tu galería.'}</Text>
              </View>
            )}
          </View>
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryTitle}>Tus fotos</Text>
            <Text style={styles.galleryHint}>Selecciona una</Text>
          </View>
          <View style={styles.gallery}>
            <ImageGallery
              data={data}
              singleSelect
              selectedId={selectedId}
              callback={(item: GalleryItem) => {
                navigation.popTo('ItemForm', { imageUri: item.uri, selectedImageId: item.id }, { merge: true });
              }}
            />
          </View>
        </>
      )}
    </View>
  );
};

export default GalleryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEFA' },
  intro: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 18 },
  eyebrow: { color: '#D65C4D', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#112A2A', fontFamily: 'serif', fontSize: 28, fontWeight: '700', marginTop: 7 },
  subtitle: { color: '#71807A', fontSize: 14, lineHeight: 20, marginTop: 7 },
  preview: { width: '100%', height: CROP_AREA_HEIGHT, backgroundColor: '#EAF8F1' },
  emptyPreview: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { color: '#60786B', fontSize: 14, lineHeight: 20, marginTop: 12, textAlign: 'center' },
  galleryHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  galleryTitle: { color: '#112A2A', fontSize: 19, fontWeight: '700' },
  galleryHint: { color: '#71807A', fontSize: 13 },
  gallery: { flex: 1, paddingHorizontal: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stateText: { color: '#71807A', fontSize: 14, marginTop: 12 },
  next: { color: '#E15444', fontSize: 15, fontWeight: '700' },
  nextDisabled: { opacity: 0.4 },
});
