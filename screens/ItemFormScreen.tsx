import React, {
    FC,
    useCallback,
    useLayoutEffect,
    useState,
    useEffect
  } from 'react';
  
  import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    Alert,
    BackHandler,
  } from 'react-native';
  
  import {
    RouteProp,
    useNavigation,
    useRoute,
  } from '@react-navigation/native';
  
//   import {
//     useDispatch,
//     useSelector,
//   } from 'react-redux';
  
  import {
    buttonStyles,
    colors,
    globalStyles,
    textStyles,
  } from '../styles';
  
  import {
    itemTypes,
  } from '../utils/constants';
  
  import {
    executeValidations,
    compressImage
  } from '../utils/Utils';
  
  import {
    useCategories,
    Category,
  } from '../hooks/categoriesHook';
  import {
    City,
    useCities,
  } from '../hooks/citiesHook';
  
  import LoadingIndicator from '../components/LoadingIndicator';
  import ConditionsModal from '../components/ConditionsModal';
  import CategoryAutocompleteContainer from '../components/CategoryAutocompleteContainer';
  import SelectRating from '../components/SelectRating';
  //import AuthLoading from '../screens/AuthLoading';
  import { NativeStackScreenProps } from '@react-navigation/native-stack';
  import { createNewItem, useUploadImage } from '../hooks/createItemHook';
  import { useActionSheet } from '@expo/react-native-action-sheet';


    type RootStackParamList = {
        ItemForm: {
        imageUri: string;
        };
    };

    type Props = NativeStackScreenProps<RootStackParamList, 'ItemForm'>;
    
    export type ValidationType = {
        valid: boolean;
        description: string;
    };

    const IMAGE_UPLOAD_TIMEOUT_MS = 30_000;

    const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number) =>
      new Promise<T>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Image upload timed out'));
        }, timeoutMs);

        promise.then(
          value => {
            clearTimeout(timeout);
            resolve(value);
          },
          error => {
            clearTimeout(timeout);
            reject(error);
          }
        );
      });
    
    const ItemForm = ({route}: Props) => {
        const navigation = useNavigation<any>();
        const { showActionSheetWithOptions } = useActionSheet();
        const {imageUri} = route.params;
        const itemMutation = createNewItem();
        const userImageUpload = useUploadImage();
  
    //const route = useRoute<ItemFormRouteProp>();
    useEffect(() => {
        console.log('imageUri:', imageUri);
      }, [imageUri]);
    // REACT QUERY
  
    const {
      data: categories = [],
      isLoading: categoriesLoading,
    } = useCategories();

    const {
      data: cities = [],
      isLoading: citiesLoading,
    } = useCities();
  
    // LOCAL STATE
  
    const [validations, setValidations] =
      useState<
        Record<string, ValidationType>
      >({});
  
    const [showAutocomplete, setShowAutocomplete] =
      useState(false);
  
    const [autocompleteType, setAutocompleteType] =
      useState('');
  
    const [offer, setOffer] =
      useState('');
  
    const [search, setSearch] =
      useState('');
  
    const [description, setDescription] =
      useState('');
  
    const [urgency, setUrgency] =
      useState(0);
  
    const [offerCategory, setOfferCategory] =
      useState<Category | null>(null);
  
    const [searchCategory, setSearchCategory] =
      useState<Category | null>(null);
  
    const [acrossCountry, setAcrossCountry] =
      useState(true);

    const [selectedCity, setSelectedCity] =
      useState<City | null>(null);
  
    const [displaySearchSection, setDisplaySearchSection] =
      useState(true);
  
    const [showConditions, setShowConditions] =
      useState(false);
  
    const [isCreatingItem, setIsCreatingItem] =
      useState(false);

    useEffect(() => {
      if (selectedCity || cities.length === 0) {
        return;
      }

      setSelectedCity(cities[0] ?? null);
    }, [cities, selectedCity]);
  
    // HEADER
  
    // VALIDATIONS
  
    const openConditions =
      useCallback(() => {
        const validationMap: Record<string, unknown[]> = {
          description: [
            {
              value: description,
              type: 'empty',
              description:
                'Este campo es necesario',
            },
          ],
        };

        if (displaySearchSection) {
          Object.assign(validationMap, {
            idOffer: [{
              value: offerCategory?.name,
              type: 'empty',
              description: 'Este campo es necesario',
            }],
            idSearch: [{
              value: searchCategory?.name,
              type: 'empty',
              description: 'Este campo es necesario',
            }],
            search: [{
              value: search,
              type: 'empty',
              description: 'Este campo es necesario',
            }],
            offer: [{
              value: offer,
              type: 'empty',
              description: 'Este campo es necesario',
            }],
          });
        }
  
        const results =
          executeValidations(
            validationMap
          );
  
        setValidations(results);
  
        if (
          Object.keys(results)
            .length > 0
        ) {
          return;
        }
  
        setShowConditions(true);
      }, [
        offer,
        search,
        description,
        offerCategory,
        searchCategory,
        displaySearchSection,
      ]);

      useLayoutEffect(() => {
        navigation.setOptions({
          gestureEnabled: !isCreatingItem,
          headerBackVisible: !isCreatingItem,
          headerRight: () => (
            <View
              style={[
                styles.button,
                {
                  paddingRight: 20,
                },
              ]}
            >
              {
              isCreatingItem ? (
                <LoadingIndicator />
              ) : (
                <TouchableOpacity
                  onPress={
                    openConditions
                  }
                >
                  <Text
                    style={
                      textStyles.link
                    }
                  >
                    Compartir
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ),
        });
      }, [
        navigation,
        //network.loading,
        isCreatingItem,
        openConditions
      ]);

    useEffect(() => {
      if (!isCreatingItem) {
        return;
      }

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => true,
      );

      return () => backHandler.remove();
    }, [isCreatingItem]);
  
    // SUBMIT
  
    const submit = async () => {
      
    if (isCreatingItem) {
      return;
    }
  
    setShowConditions(false);
    setIsCreatingItem(true);

    try {
        const response = await itemMutation.mutateAsync({
          description,
      
          type: displaySearchSection
            ? itemTypes.OFFERS
            : itemTypes.DONATION,
      
          title: displaySearchSection ? offer : description,
          urgency,
          cityId: selectedCity?.id,
      
          products: displaySearchSection ? [
            {
              title: offer,
              type: 'offer',
              lastCategory: {
                id: offerCategory?.id,
              },
            },
            {
              title: search,
              type: 'search',
              lastCategory: {
                id: searchCategory?.id,
              },
            },
          ] : [],
      
          regions: [],
          communes: [],
        });

        console.log('item created item_id:', response.item_id);

        try {
          const imageResponse = await withTimeout(
            (async () => {
              const compressed = await compressImage(imageUri);
              return userImageUpload.mutateAsync({
                itemId: response.item_id,
                image: {
                  uri: compressed.uri,
                  type: 'image/jpeg',
                  name: 'image',
                },
              });
            })(),
            IMAGE_UPLOAD_TIMEOUT_MS
          );

          if (imageResponse?.status !== 200) {
            throw new Error('Image upload did not return HTTP 200');
          }

          console.log('successfully image uploaded!');
        } catch (imageError) {
          console.log('error when uploading item image:', imageError);
          setIsCreatingItem(false);
          Alert.alert(
            'No se pudo subir la imagen',
            'El artículo fue creado, pero la imagen no se pudo cargar. Serás enviado al inicio.',
            [
              {
                text: 'OK',
                onPress: () => navigation.reset({
                  index: 0,
                  routes: [{ name: 'Home' }],
                }),
              },
            ]
          );
          return;
        }

        setIsCreatingItem(false);
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Home',
            },
          ],
        });

      } catch (error) {
        console.log("error when creating item::::::", error);
        setIsCreatingItem(false);
      }
    };
  
    // AUTOCOMPLETE
  
    const onClickInput = (
      type: string
    ) => {
      setShowAutocomplete(true);
      setAutocompleteType(type);
    };
  
    const onCancelAutocomplete =
      () => {
        setShowAutocomplete(false);
      };
  
    const onSetAutocomplete = (
      item: Category,
      type: string
    ) => {
      console.log("type is:::", type);
      
      if (
        type === itemTypes.OFFERS
      ) {
        console.log("category name is::::", item.name)
        setOfferCategory(item);
      }
  
      if (
        type ===
        itemTypes.SEARCHING
      ) {
        console.log("category name is::::", item.name)
        setSearchCategory(item);
      }
    };

    const selectCity = () => {
      if (cities.length === 0) {
        return;
      }

      const cancelButtonIndex = cities.length;

      showActionSheetWithOptions(
        {
          options: [...cities.map(city => city.name), 'Cancelar'],
          cancelButtonIndex,
          title: 'Selecciona una ciudad',
        },
        buttonIndex => {
          if (
            buttonIndex === undefined ||
            buttonIndex === cancelButtonIndex
          ) {
            return;
          }

          setSelectedCity(cities[buttonIndex]);
        }
      );
    };
  
    // ERRORS
  
    const renderValidationError =
      (key: string) => {
        const validation =
          validations[key];
  
        if (!validation) {
          return null;
        }
  
        if (!validation.valid) {
          return (
            <View
              style={
                styles.errorContainer
              }
            >
              <Text
                style={
                  styles.errorText
                }
              >
                {
                  validation.description
                }
              </Text>
            </View>
          );
        }
  
        return null;
      };
  
    return (
      <View style={styles.screen}>
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={
            false
          }
        >
        <ConditionsModal
          visible={showConditions}
          onCancel={() =>
            setShowConditions(false)
          }
          onAccept={submit}
        />
  
        <CategoryAutocompleteContainer
          type={autocompleteType}
          visible={
            showAutocomplete &&
            !categoriesLoading
          }
          options={categories}
          onCancel={
            onCancelAutocomplete
          }
          textSelected={
            onSetAutocomplete
          }
        />
  
          <View
            style={
              styles.formContainer
            }
          >
            <View
              style={[
                styles.imageDescLine,
                !displaySearchSection && styles.donationImageDescLine,
              ]}
            >

                
              <Image
                source={{
                  uri: imageUri,
                }}
                style={[
                  styles.pictureImage,
                  !displaySearchSection && styles.donationPictureImage,
                ]}
                onLoad={() => console.log('IMAGE LOADED')}
                onError={(e) => console.log('IMAGE ERROR', e.nativeEvent)}
              />
  
              <View
                style={[
                  styles.descriptionInput,
                  !displaySearchSection && styles.donationDescriptionInput,
                ]}
              >
                <TextInput
                  multiline
                  value={description}
                  onChangeText={
                    setDescription
                  }
                  style={
                    [
                      textStyles.input,
                      styles.input,
                      styles.descriptionTextInput,
                    ]
                  }
                    placeholder= {displaySearchSection ? "Escribe una descripción" : 'Escribe una descripción. Agrega toda la información que creas necesaria. Cantidad, tamaño , etc'}
                  placeholderTextColor={
                    colors.INPUT_TEXT
                  }
                />
              </View>
            </View>
  
            {renderValidationError(
              'description'
            )}

            <View style={styles.typeSelector}>
              <TouchableOpacity
                onPress={() => {
                  setDisplaySearchSection(true);
                  setValidations({});
                }}
                style={[
                  styles.typeOption,
                  displaySearchSection && styles.typeOptionSelected,
                ]}
              >
                <Text style={[
                  styles.typeOptionText,
                  displaySearchSection && styles.typeOptionTextSelected,
                ]}>
                  Intercambio
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setDisplaySearchSection(false);
                  setValidations({});
                }}
                style={[
                  styles.typeOption,
                  !displaySearchSection && styles.typeOptionDonationSelected,
                ]}
              >
                <Text style={[
                  styles.typeOptionText,
                  !displaySearchSection && styles.typeOptionTextSelected,
                ]}>
                  Donación
                </Text>
              </TouchableOpacity>
            </View>

            {displaySearchSection && (
              <>
  
            <View style={styles.line}>
              <View
                style={
                  styles.buttonOffer
                }
              >
                <Text style={styles.sectionLabel}>

                
                  Ofrezco
                </Text>
              </View>
            </View>
  
            <TextInput
              value={offer}
              onChangeText={setOffer}
              style={[
                textStyles.input,
                styles.input,
                styles.tradeDetailsInput,
              ]}
              placeholder="¿Que Ofreces?"
              placeholderTextColor={colors.INPUT_TEXT}
            />
  
            {renderValidationError(
              'offer'
            )}
  
            <TextInput
              value={
                offerCategory?.name ??
                ''
              }
              style={[textStyles.input, styles.input]}
              placeholder="Pertenece a categoría"
              placeholderTextColor={colors.INPUT_TEXT}
              onTouchStart={() =>
                onClickInput(
                  itemTypes.OFFERS
                )
              }
            />
  
            {renderValidationError(
              'idOffer'
            )}
  
                <View
                  style={
                    styles.line
                  }
                >
                  <View
                    style={
                      styles.buttonSearch
                    }
                  >
                    <Text style={styles.sectionLabel}>
                      Busco
                    </Text>
                  </View>
                </View>
  
                <TextInput
                  value={search}
                  onChangeText={
                    setSearch
                  }
                  style={
                    [
                      textStyles.input,
                      styles.input,
                      styles.tradeDetailsInput,
                    ]
                  }
                  placeholder="¿Que buscas?"
                  placeholderTextColor={colors.INPUT_TEXT}
                />
  
                {renderValidationError(
                  'search'
                )}
  
                <TextInput
                  value={
                    searchCategory?.name ??
                    ''
                  }
                  style={
                    [textStyles.input, styles.input]
                  }
                  placeholder="Pertenece a categoría"
                  placeholderTextColor={colors.INPUT_TEXT}
                  onTouchStart={() =>
                    onClickInput(
                      itemTypes.SEARCHING
                    )
                  }
                />
  
                {renderValidationError(
                  'idSearch'
                )}
              </>
            )}
  
            <View style={styles.line}>
              <Text
                style={
                  styles.urgencyLabel
                }
              >
                Nivel de Urgencia
              </Text>
  
              <View
                style={
                  styles.ratingContainer
                }
              >
                <SelectRating
                  value={urgency}
                  onChange={
                    setUrgency
                  }
                />
              </View>
            </View>
  
            <View style={styles.line}>
              <Text
                style={
                  styles.urgencyLabel
                }
              >
               {displaySearchSection 
               ? '¿Intercambios en todo el pais?'
                 : '¿Donaciones en todo el pais?'}
              </Text>
  
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acrossCountry }}
                accessibilityLabel="Intercambios en todo el país"
                onPress={() => setAcrossCountry(!acrossCountry)}
                style={[
                  styles.checkbox,
                  acrossCountry && styles.checkboxChecked,
                ]}
              >
                {acrossCountry && (
                  <Text style={styles.checkboxCheckmark}>✓</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.line}>
              <Text style={styles.urgencyLabel}>
                Ciudad:
              </Text>

              <TouchableOpacity
                style={styles.cityPicker}
                onPress={selectCity}
                disabled={citiesLoading || cities.length === 0}
              >
                <Text style={styles.cityPickerText}>
                  {citiesLoading
                    ? 'Cargando ciudades...'
                    : selectedCity?.name ?? 'No hay ciudades'}
                </Text>
                <Text style={styles.cityPickerChevron}>⌄</Text>
              </TouchableOpacity>
            </View>
          </View>
        
        </ScrollView>

        {isCreatingItem && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        )}
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
    },
    container: {
      flex: 1,
      backgroundColor: 'white',
    },
  
    formContainer: {
      marginTop: 10,
      marginHorizontal: 10,
      gap: 16,
    },
  
    line: {
      ...globalStyles.containerHorizontal,
  
      alignItems: 'center',
    },
  
    imageDescLine: {
      ...globalStyles.containerHorizontal,
  
    },

    donationImageDescLine: {
      flexDirection: 'column',
      gap: 12,
    },

    typeSelector: {
      flexDirection: 'row',
      gap: 8,
    },

    typeOption: {
      alignItems: 'center',
      backgroundColor: colors.WHITE,
      borderColor: '#B8B8B8',
      borderRadius: 8,
      borderWidth: 1,
      flex: 1,
      paddingVertical: 10,
    },

    typeOptionSelected: {
      backgroundColor: colors.PURPLE,
      borderColor: colors.PURPLE,
    },

    typeOptionDonationSelected: {
      backgroundColor: '#FF7A00',
      borderColor: '#FF7A00',
    },

    typeOptionText: {
      color: '#262626',
      fontWeight: '600',
    },

    typeOptionTextSelected: {
      color: colors.WHITE,
    },
  
    urgencyLabel: {
      ...textStyles.label,
  
      flex: 2,
      color: '#262626',
    },
  
    ratingContainer: {
      flex: 3,
    },

    checkbox: {
      width: 24,
      height: 24,
      borderWidth: 1,
      borderColor: '#B8B8B8',
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.WHITE,
    },

    checkboxChecked: {
      backgroundColor: colors.PURPLE,
      borderColor: colors.PURPLE,
    },

    checkboxCheckmark: {
      color: colors.WHITE,
      fontSize: 16,
      fontWeight: '700',
      lineHeight: 19,
    },

    cityPicker: {
      ...globalStyles.containerHorizontal,
      flex: 3,
      minHeight: 44,
      paddingHorizontal: 12,
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.WHITE,
      borderColor: '#B8B8B8',
      borderRadius: 8,
      borderWidth: 1,
    },

    cityPickerText: {
      color: '#262626',
    },

    cityPickerChevron: {
      color: '#262626',
      fontSize: 20,
    },
  
    pictureImage: {

      width: 150,
      height: 150,
    },

    donationPictureImage: {
      alignSelf: 'center',
    },
  
    descriptionInput: {
      flex: 7,
      height: '100%',
    },

    donationDescriptionInput: {
      flex: 0,
      height: 150,
      width: '100%',
    },

    descriptionTextInput: {
      flex: 1,
      textAlignVertical: 'top',
    },

    input: {
      backgroundColor: colors.WHITE,
      borderColor: '#B8B8B8',
      borderRadius: 8,
      borderWidth: 1,
      color: '#262626',
      minHeight: 44,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },

    tradeDetailsInput: {
      minHeight: 88,
    },
  
    buttonOffer: {
    //   ...buttonStyles.small,
  
      backgroundColor:
        colors.PURPLE,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
  
    buttonSearch: {
    //   ...buttonStyles.small,
  
      backgroundColor:
        colors.BLUE_LIGHT,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },

    sectionLabel: {
      color: colors.WHITE,
      fontWeight: '600',
    },
  
    errorContainer: {
      paddingLeft: 10,
  
    },
  
    errorText: {
      fontSize: 12,
  
      color: 'red',
    },
    loadingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.3)',
      elevation: 1000,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
  
    button: {
      ...buttonStyles.link,
  
      justifyContent:
        'center',
  
      alignItems: 'center',
    },
  });
  
  export default ItemForm;
