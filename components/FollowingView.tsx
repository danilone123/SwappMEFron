import React, { FC, useCallback, useEffect, useState } from 'react';

import {
  FlatList,
  RefreshControl,
  Text,
  View,
  StyleSheet
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { getFollowingItems } from '../hooks/createItemHook';
import { PostItem } from '../screens/HomeScreen';
import  { _parseItems }   from '../utils/PostParsing';
import FollowingItem from '../components/FollowingItem';
import LoadingIndicator from '../components/LoadingIndicator';
import { getUser } from '../servicesSecure/authStorage'

type Props = {
  navigation: any;
};

export interface UserResponse {
    user: {
      id: number;
      userName: string;
      nickName: string;
      phone: string;
      userHasPreference: boolean;   
    }
}

const FollowingView: FC<Props> = ({
  navigation,
}) => {
  const followingMutation = getFollowingItems(); 
  const [items, setItems] = useState<PostItem[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [user, setUserData] = useState<UserResponse['user'] | null>(null);


  const loadItems = useCallback(async () => {
    try {
        setIsRefreshing(true);
        const response = await followingMutation.mutateAsync()
        let items = _parseItems(response)
        setItems(items)
    } catch (error) {
        console.error(error);
    } finally {
        setIsRefreshing(false);
    }
  }, []);

  const loadUserData = async () => {
    try {
      const response = await getUser();
      setUserData(response);
    } catch (error) {
      console.error(error);
    }
};

  useEffect(() => {
    loadItems();
    loadUserData();
  }, [loadItems]);

  const isOffertable = useCallback(
    (item: PostItem) => user?.id !== item.user.id,
    [user?.id],
  );

  const handleRefresh = useCallback(() => {
    loadItems();
  }, [loadItems]);

  const renderItem = useCallback(
    ({ item }: { item: PostItem }) => (
      <FollowingItem
        post={item}
        isOffertable={isOffertable(item)}
        navigation={navigation}
        callback={() =>
          navigation.navigate('OfferParamItem', {
            post: item,
          })
        }
        // modalFunction={(text: string, onSuccess: () => void) => {
        //   // openModal(text, onSuccess)
        // }}
      />
    ),
    [navigation, isOffertable],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.heading}>
            <Text style={styles.eyebrow}>TUS FAVORITOS</Text>
            <Text style={styles.title}>Siguiendo</Text>
            <Text style={styles.subtitle}>Los artículos que te interesan, en un solo lugar.</Text>
          </View>
        }
        ListEmptyComponent={isRefreshing ? <LoadingIndicator /> : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Feather name="heart" size={24} color="#55796A" />
            </View>
            <Text style={styles.emptyTitle}>Aún no sigues artículos</Text>
            <Text style={styles.emptyText}>Los artículos que sigas aparecerán aquí.</Text>
          </View>
        )}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={['#FF705E']} tintColor="#FF705E" />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, width: '100%', backgroundColor: '#FFFEFA' },
    listContent: { flexGrow: 1, padding: 20, paddingBottom: 32 },
    heading: { marginBottom: 24, marginTop: 8 },
    eyebrow: { color: '#D65C4D', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
    title: { color: '#112A2A', fontFamily: 'serif', fontSize: 34, fontWeight: '700', marginTop: 6 },
    subtitle: { color: '#71807A', fontSize: 15, lineHeight: 22, marginTop: 8 },
    emptyState: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 18, borderWidth: 1, padding: 28 },
    emptyIcon: { alignItems: 'center', backgroundColor: '#EAF8F1', borderRadius: 26, height: 52, justifyContent: 'center', width: 52 },
    emptyTitle: { color: '#112A2A', fontSize: 17, fontWeight: '700', marginTop: 14, textAlign: 'center' },
    emptyText: { color: '#71807A', fontSize: 14, lineHeight: 20, marginTop: 6, textAlign: 'center' },
  });

export default FollowingView;
