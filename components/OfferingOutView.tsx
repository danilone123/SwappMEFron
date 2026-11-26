import React, {
    useCallback,
    useEffect,
    useState,
  } from 'react';
  
  import {
    FlatList,
    Linking,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
  } from 'react-native';
  
  import { FontAwesome } from '@expo/vector-icons';
  import { useActionSheet } from '@expo/react-native-action-sheet';
  
  import OfferingOutItem from '../components/OfferingOutItem';
  import LoadingIndicator from '../components/LoadingIndicator';
  import { ItemsOffered } from '../services/CreateUserService';
  import {
    getOffersMadeForMe,
    getRejectedOffersMadeByMe,
  } from '../hooks/createItemHook';
  import { updateUserOffer } from '../hooks/offerHook';
  
  import {
    colors,
    globalStyles,
    textStyles,
  } from '../styles';
  
  import {
    ItemStatus,
  } from '../utils/constants';
  
  type ItemStatusType =
    typeof ItemStatus[keyof typeof ItemStatus];
  
  type Props = {
    /** A new value signals that a made-offer notification was opened. */
    notificationRefreshKey?: number;
  };
  
  const OfferingOutView: React.FC<Props> = ({ notificationRefreshKey }) => {
    const { showActionSheetWithOptions } =
      useActionSheet();
    
    const updateOfferMutation = updateUserOffer();
    const getOffersMadeForMeMutation = getOffersMadeForMe();
    const getRejectedOffersMadeByMeMutation = getRejectedOffersMadeByMe();
  
    const [offers, setOffers] = useState<
    ItemsOffered[]
    >([]);
    const [rejectedOffers, setRejectedOffers] = useState<ItemsOffered[]>([]);
  
    const [isRefreshing, setIsRefreshing] =
      useState(false);
  
    const [isLoading, setIsLoading] =
      useState(false);
  
    const loadItems = useCallback(async () => {
      try {
        setIsRefreshing(true);
  
        const [response, rejectedResponse] = await Promise.all([
          getOffersMadeForMeMutation.mutateAsync(),
          getRejectedOffersMadeByMeMutation.mutateAsync(),
        ]);
        setOffers(
          response.filter((offer) => offer.status !== ItemStatus.REJECTED)
        );
        setRejectedOffers(rejectedResponse);

      } catch (error) {
        console.log(error);
      } finally {
        setIsRefreshing(false);
      }
    }, []);
  
    useEffect(() => {
      loadItems();
    }, [loadItems]);
  
    useEffect(() => {
      if (notificationRefreshKey !== undefined) {
        loadItems();
      }
    }, [loadItems, notificationRefreshKey]);
  
    const updateStatus = useCallback(
      async (
        post: ItemsOffered,
        status: ItemStatusType
      ) => {
        try {

          setIsLoading(true);
          let data = { id : post.id, status : status }
          await updateOfferMutation.mutateAsync(data);
  
          if (
            status === ItemStatus.CANCELLED
          ) {
            setOffers(current =>
              current.filter(
                offer => offer.id !== post.id
              )
            );
          }
        } catch (error) {
          console.log(error);
        } finally {
          setIsLoading(false);
        }
      },
      []
    );
  
    const contactFunction = useCallback(
      (item: ItemsOffered) => {
        showActionSheetWithOptions(
          {
            options: [
              'Whatsapp',
              'Telefono',
              'Cancelar',
            ],
            cancelButtonIndex: 2,
            title: 'Contactarse Por:',
            icons: [
              <FontAwesome
                key="wa"
                name="whatsapp"
                size={24}
              />,
              <FontAwesome
                key="phone"
                name="phone"
                size={24}
              />,
            ],
          },
          (buttonIndex?: number) => {
            switch (buttonIndex) {
              case 0:
                Linking.openURL(
                  `https://wa.me/56${item.firstItem.user.phone}`
                );
                break;
  
              case 1:
                Linking.openURL(
                  `tel:+56${item.firstItem.user.phone}`
                );
                break;
            }
          }
        );
      },
      [showActionSheetWithOptions]
    );
  
    const renderItem = ({
      item,
    }: {
      item: ItemsOffered;
    }) => (
      <OfferingOutItem
        post={item}
        updateStatus={updateStatus}
        contactFunction={contactFunction}
        //modalFunction={() => {}}
      />
    );

    const renderRejectedOffers = () => {
      if (rejectedOffers.length === 0) return null;

      return (
        <View>
          <Text style={styles.rejectedOffersTitle}>
            Ofertas Rechazadas
          </Text>
          {rejectedOffers.map((offer) => (
            <OfferingOutItem
              key={offer.id}
              post={offer}
              updateStatus={updateStatus}
              contactFunction={contactFunction}
            />
          ))}
        </View>
      );
    };
  
    if (isLoading) {
      return <LoadingIndicator />;
    }
  
    return (
      <View style={styles.container}>
        <View style={styles.body}>
          <View style={styles.screenHeader}>
            <Text style={styles.eyebrow}>ACTIVIDAD</Text>
            <Text style={styles.title}>Ofertas enviadas</Text>
            <Text style={styles.subtitle}>
              Sigue el estado de las propuestas que hiciste.
            </Text>
          </View>
          {offers.length === 0 && rejectedOffers.length === 0 ? (
            <View
              style={
                styles.noItemsMessageContainer
              }
            >
              <Text style={styles.emptyTitle}>No tienes ofertas enviadas</Text>
              <Text style={styles.emptyCopy}>Cuando propongas un intercambio, podrás seguirlo desde aquí.</Text>
  
              <TouchableOpacity
                onPress={loadItems}
              >
                <Text style={styles.refreshText}>Actualizar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={offers}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              ListFooterComponent={renderRejectedOffers}
              contentContainerStyle={styles.itemList}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={loadItems}
                  colors={[colors.BLUE]}
                />
              }
            />
          )}
        </View>
      </View>
    );
  };
  
  export default OfferingOutView;
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#FFFEFA',
    },
  
    body: {
      flex: 1,
    },
    screenHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14 },
    eyebrow: { color: '#E26151', fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
    title: { color: '#112A2A', fontSize: 26, fontWeight: '700', letterSpacing: -0.7, marginTop: 4 },
    subtitle: { color: '#64736D', fontSize: 14, lineHeight: 20, marginTop: 5 },
  
    noItemsMessageContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: { color: '#112A2A', fontSize: 16, fontWeight: '700', textAlign: 'center' },
    emptyCopy: { color: '#74827C', fontSize: 13, lineHeight: 19, marginTop: 7, paddingHorizontal: 36, textAlign: 'center' },
    refreshText: { color: '#D65343', fontSize: 14, fontWeight: '700', marginTop: 16 },
  
    itemList: {
      paddingHorizontal: 16,
      paddingBottom: 28,
    },
    rejectedOffersTitle: {
      color: '#65746D',
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.8,
      marginTop: 18,
      marginBottom: 10,
    },
  });
