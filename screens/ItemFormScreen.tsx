import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useActionSheet } from '@expo/react-native-action-sheet';

import CategoryAutocompleteContainer from '../components/CategoryAutocompleteContainer';
import ConditionsModal from '../components/ConditionsModal';
import SelectRating from '../components/SelectRating';
import { Category, useCategories } from '../hooks/categoriesHook';
import { City, useCities } from '../hooks/citiesHook';
import { createNewItem, useUploadImage } from '../hooks/createItemHook';
import { itemTypes } from '../utils/constants';
import { compressImage, executeValidations } from '../utils/Utils';
import { GalleryParamList } from './GalleryScreen';

type Props = NativeStackScreenProps<GalleryParamList, 'ItemForm'>;

export type ValidationType = { valid: boolean; description: string };

const IMAGE_UPLOAD_TIMEOUT_MS = 30_000;

const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number) =>
  new Promise<T>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Image upload timed out')), timeoutMs);
    promise.then(
      value => { clearTimeout(timeout); resolve(value); },
      error => { clearTimeout(timeout); reject(error); },
    );
  });

export default function ItemFormScreen({ navigation, route }: Props) {
  const imageUri = route.params?.imageUri;
  const { showActionSheetWithOptions } = useActionSheet();
  const itemMutation = createNewItem();
  const imageUpload = useUploadImage();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: cities = [], isLoading: citiesLoading } = useCities();
  const [validations, setValidations] = useState<Record<string, ValidationType>>({});
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteType, setAutocompleteType] = useState('');
  const [offer, setOffer] = useState('');
  const [search, setSearch] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState(0);
  const [offerCategory, setOfferCategory] = useState<Category | null>(null);
  const [searchCategory, setSearchCategory] = useState<Category | null>(null);
  const [acrossCountry, setAcrossCountry] = useState(true);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [displaySearchSection, setDisplaySearchSection] = useState(true);
  const [showConditions, setShowConditions] = useState(false);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!selectedCity && cities.length > 0) setSelectedCity(cities[0]);
  }, [cities, selectedCity]);

  useEffect(() => {
    if (imageUri) setImageError(false);
  }, [imageUri]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Crear publicación',
      headerStyle: { backgroundColor: '#FFFEFA' },
      headerTintColor: '#112A2A',
      headerShadowVisible: false,
      gestureEnabled: !isCreatingItem,
      headerBackVisible: !isCreatingItem,
    });
  }, [navigation, isCreatingItem]);

  useEffect(() => {
    if (!isCreatingItem) return;
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => backHandler.remove();
  }, [isCreatingItem]);

  const openConditions = useCallback(() => {
    const validationMap: Record<string, unknown[]> = {
      description: [{ value: description, type: 'empty', description: 'Este campo es necesario' }],
    };
    if (displaySearchSection) {
      Object.assign(validationMap, {
        idOffer: [{ value: offerCategory?.name, type: 'empty', description: 'Este campo es necesario' }],
        idSearch: [{ value: searchCategory?.name, type: 'empty', description: 'Este campo es necesario' }],
        offer: [{ value: offer, type: 'empty', description: 'Este campo es necesario' }],
        search: [{ value: search, type: 'empty', description: 'Este campo es necesario' }],
      });
    }
    const results = executeValidations(validationMap);
    setValidations(results);
    setImageError(!imageUri);
    if (!imageUri || Object.keys(results).length > 0) return;
    setShowConditions(true);
  }, [description, displaySearchSection, imageUri, offer, offerCategory, search, searchCategory]);

  const finishPublication = () => {
    const returnToTab = route.params?.returnToTab ?? 'Home';
    navigation.reset({ index: 0, routes: [{ name: 'ItemForm' }] });
    navigation.getParent()?.navigate(returnToTab as never);
  };

  const submit = async () => {
    if (isCreatingItem || !imageUri) return;
    setShowConditions(false);
    setIsCreatingItem(true);
    try {
      const response = await itemMutation.mutateAsync({
        description,
        type: displaySearchSection ? itemTypes.OFFERS : itemTypes.DONATION,
        title: displaySearchSection ? offer : description,
        urgency,
        cityId: selectedCity?.id,
        products: displaySearchSection ? [
          { title: offer, type: 'offer', lastCategory: { id: offerCategory?.id } },
          { title: search, type: 'search', lastCategory: { id: searchCategory?.id } },
        ] : [],
        regions: [],
        communes: [],
      });

      try {
        const imageResponse = await withTimeout((async () => {
          const compressed = await compressImage(imageUri);
          return imageUpload.mutateAsync({
            itemId: response.item_id,
            image: { uri: compressed.uri, type: 'image/jpeg', name: 'image' },
          });
        })(), IMAGE_UPLOAD_TIMEOUT_MS);
        if (imageResponse?.status !== 200) throw new Error('Image upload did not return HTTP 200');
      } catch (error) {
        console.error('Error uploading item image:', error);
        setIsCreatingItem(false);
        Alert.alert(
          'No se pudo subir la imagen',
          'El artículo fue creado, pero la imagen no se pudo cargar. Serás enviado al inicio.',
          [{ text: 'OK', onPress: finishPublication }],
        );
        return;
      }
      setIsCreatingItem(false);
      finishPublication();
    } catch (error) {
      console.error('Error creating item:', error);
      setIsCreatingItem(false);
      Alert.alert('Error', 'No se pudo crear la publicación. Inténtalo nuevamente.');
    }
  };

  const selectCity = () => {
    if (cities.length === 0) return;
    const cancelButtonIndex = cities.length;
    showActionSheetWithOptions({
      options: [...cities.map(city => city.name), 'Cancelar'],
      cancelButtonIndex,
      title: 'Selecciona una ciudad',
    }, index => {
      if (index !== undefined && index !== cancelButtonIndex) setSelectedCity(cities[index]);
    });
  };

  const validationError = (key: string) => {
    const validation = validations[key];
    return validation && !validation.valid ? <Text style={styles.error}>{validation.description}</Text> : null;
  };

  const categoryField = (type: string, category: Category | null, errorKey: string) => (
    <>
      <TouchableOpacity
        style={styles.select}
        onPress={() => { setAutocompleteType(type); setShowAutocomplete(true); }}
        disabled={categoriesLoading}
        accessibilityRole="button"
      >
        <Text style={category ? styles.selectText : styles.placeholder}>
          {categoriesLoading ? 'Cargando categorías...' : category?.name || 'Selecciona una categoría'}
        </Text>
        <Feather name="chevron-down" size={20} color="#71807A" />
      </TouchableOpacity>
      {validationError(errorKey)}
    </>
  );

  return (
    <View style={styles.screen}>
      {showConditions && <ConditionsModal visible onCancel={() => setShowConditions(false)} onAccept={submit} />}
      {showAutocomplete && !categoriesLoading && <CategoryAutocompleteContainer
        type={autocompleteType}
        visible
        options={categories}
        onCancel={() => setShowAutocomplete(false)}
        textSelected={(item: Category, type: string) => {
          if (type === itemTypes.OFFERS) setOfferCategory(item);
          if (type === itemTypes.SEARCHING) setSearchCategory(item);
        }}
      />}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>CREA TU PUBLICACIÓN</Text>
        <Text style={styles.heading}>Muéstranos lo que tienes.</Text>
        <Text style={styles.subtitle}>Una buena foto y una descripción clara ayudan a encontrar el intercambio ideal.</Text>

        <Text style={styles.label}>FOTO</Text>
        <TouchableOpacity
          style={styles.photoPicker}
          onPress={() => navigation.navigate('Gallery', { selectedImageId: route.params?.selectedImageId })}
          accessibilityRole="button"
          accessibilityLabel={imageUri ? 'Cambiar foto' : 'Añadir foto'}
        >
          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.photo} resizeMode="cover" />
              <View style={styles.changePhoto}><Feather name="image" size={15} color="#112A2A" /><Text style={styles.changePhotoText}>Cambiar foto</Text></View>
            </>
          ) : (
            <View style={styles.photoPlaceholder}>
              <View style={styles.photoIcon}><Feather name="plus" size={24} color="#55796A" /></View>
              <Text style={styles.photoTitle}>Añadir foto</Text>
              <Text style={styles.photoHint}>Selecciona una imagen de tu galería</Text>
            </View>
          )}
        </TouchableOpacity>
        {imageError && <Text style={styles.error}>Selecciona una foto para continuar.</Text>}

        <Text style={styles.label}>TIPO DE PUBLICACIÓN</Text>
        <View style={styles.typeSelector}>
          {[{ label: 'Intercambio', value: true }, { label: 'Donación', value: false }].map(option => (
            <TouchableOpacity key={option.label} style={[styles.typeOption, displaySearchSection === option.value && styles.typeSelected]} onPress={() => { setDisplaySearchSection(option.value); setValidations({}); }} accessibilityRole="button" accessibilityState={{ selected: displaySearchSection === option.value }}>
              <Text style={[styles.typeText, displaySearchSection === option.value && styles.typeTextSelected]}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>DESCRIPCIÓN</Text>
        <TextInput value={description} onChangeText={setDescription} style={[styles.input, styles.description]} placeholder="Cuéntanos sobre tu artículo" placeholderTextColor="#8A9991" multiline />
        {validationError('description')}

        {displaySearchSection && <>
          <Text style={styles.sectionTitle}>Lo que ofreces</Text>
          <Text style={styles.label}>ARTÍCULO</Text>
          <TextInput value={offer} onChangeText={setOffer} style={styles.input} placeholder="¿Qué ofreces?" placeholderTextColor="#8A9991" />
          {validationError('offer')}
          <Text style={styles.label}>CATEGORÍA</Text>
          {categoryField(itemTypes.OFFERS, offerCategory, 'idOffer')}
          <Text style={styles.sectionTitle}>Lo que buscas</Text>
          <Text style={styles.label}>ARTÍCULO</Text>
          <TextInput value={search} onChangeText={setSearch} style={styles.input} placeholder="¿Qué buscas?" placeholderTextColor="#8A9991" />
          {validationError('search')}
          <Text style={styles.label}>CATEGORÍA</Text>
          {categoryField(itemTypes.SEARCHING, searchCategory, 'idSearch')}
        </>}

        <Text style={styles.sectionTitle}>Más detalles</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Nivel de urgencia</Text>
          <View style={styles.rating}><SelectRating value={urgency} onChange={setUrgency} /></View>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{displaySearchSection ? '¿Intercambios en todo el país?' : '¿Donaciones en todo el país?'}</Text>
          <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: acrossCountry }} accessibilityLabel="En todo el país" onPress={() => setAcrossCountry(!acrossCountry)} style={[styles.checkbox, acrossCountry && styles.checkboxChecked]}>
            {acrossCountry && <Feather name="check" size={16} color="#FFFFFF" />}
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>CIUDAD</Text>
        <TouchableOpacity style={styles.select} onPress={selectCity} disabled={citiesLoading || cities.length === 0} accessibilityRole="button">
          <Text style={styles.selectText}>{citiesLoading ? 'Cargando ciudades...' : selectedCity?.name ?? 'No hay ciudades'}</Text>
          <Feather name="chevron-down" size={20} color="#71807A" />
        </TouchableOpacity>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.publish} onPress={openConditions} disabled={isCreatingItem} accessibilityRole="button">
          <Text style={styles.publishText}>Publicar</Text>
        </TouchableOpacity>
      </View>
      {isCreatingItem && <View style={styles.loadingOverlay}><ActivityIndicator size="large" color="#FF705E" /></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFEFA' },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  eyebrow: { color: '#D65C4D', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  heading: { color: '#112A2A', fontFamily: 'serif', fontSize: 32, fontWeight: '700', letterSpacing: -1, marginTop: 8 },
  subtitle: { color: '#71807A', fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 8 },
  label: { color: '#71807A', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8, marginTop: 20 },
  photoPicker: { backgroundColor: '#F5FAF7', borderColor: '#89A398', borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, height: 200, overflow: 'hidden' },
  photo: { height: '100%', width: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoIcon: { alignItems: 'center', backgroundColor: '#EAF8F1', borderRadius: 24, height: 48, justifyContent: 'center', width: 48 },
  photoTitle: { color: '#173B31', fontSize: 15, fontWeight: '700', marginTop: 10 },
  photoHint: { color: '#71807A', fontSize: 13, marginTop: 5 },
  changePhoto: { alignItems: 'center', backgroundColor: '#FFFEFA', borderRadius: 10, bottom: 12, flexDirection: 'row', gap: 6, paddingHorizontal: 11, paddingVertical: 8, position: 'absolute', right: 12 },
  changePhotoText: { color: '#112A2A', fontSize: 13, fontWeight: '700' },
  typeSelector: { flexDirection: 'row', gap: 8 },
  typeOption: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#D8E1DB', borderRadius: 12, borderWidth: 1, flex: 1, paddingVertical: 13 },
  typeSelected: { backgroundColor: '#173B31', borderColor: '#173B31' },
  typeText: { color: '#607069', fontSize: 14, fontWeight: '700' },
  typeTextSelected: { color: '#FFFFFF' },
  input: { backgroundColor: '#FFFFFF', borderColor: '#D8E1DB', borderRadius: 12, borderWidth: 1, color: '#112A2A', fontSize: 15, minHeight: 50, paddingHorizontal: 14, paddingVertical: 12 },
  description: { minHeight: 110, textAlignVertical: 'top' },
  sectionTitle: { color: '#112A2A', fontSize: 20, fontWeight: '700', marginTop: 30 },
  select: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#D8E1DB', borderRadius: 12, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', minHeight: 50, paddingHorizontal: 14 },
  selectText: { color: '#112A2A', flex: 1, fontSize: 15 },
  placeholder: { color: '#8A9991', flex: 1, fontSize: 15 },
  detailRow: { alignItems: 'center', borderBottomColor: '#E7EEE9', borderBottomWidth: 1, flexDirection: 'row', gap: 12, justifyContent: 'space-between', minHeight: 58 },
  detailLabel: { color: '#344B42', flex: 1, fontSize: 14 },
  rating: { flex: 1, height: 44 },
  checkbox: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#B8C9BF', borderRadius: 6, borderWidth: 1, height: 24, justifyContent: 'center', width: 24 },
  checkboxChecked: { backgroundColor: '#173B31', borderColor: '#173B31' },
  error: { color: '#B33A2C', fontSize: 12, marginTop: 6 },
  footer: { backgroundColor: '#FFFEFA', borderTopColor: '#E1E9E3', borderTopWidth: 1, padding: 16 },
  publish: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 16, justifyContent: 'center', minHeight: 54 },
  publishText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', backgroundColor: 'rgba(255, 254, 250, 0.75)', justifyContent: 'center', zIndex: 1000 },
});
