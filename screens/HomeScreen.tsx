import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useFocusEffect, useRoute } from '@react-navigation/native';

import AdContainer from '../components/AdContainer';
import { getAllItems } from '../hooks/createItemHook';
import { getUser } from '../servicesSecure/authStorage';
import { _parseItems } from '../utils/PostParsing';
import { itemTypes } from '../utils/constants';
import { RootStackParamList } from './DescriptionScreen';

export interface PostItem {
  id: string;
  images: any;
  type: string;
  offer: string;
  search: string;
  description: string;
  urgency: number;
  follow: boolean;
  numberFollowers: number;
  numberComments: number;
  showSwapp: any;
  user: any;
  placeToChange: string;
  status?: string;
}

type HomeFeedItem =
  | { type: 'post'; post: PostItem }
  | { type: 'ad'; id: string };

type HomeRouteProp = RouteProp<RootStackParamList, 'Dashboard'>;

const FALLBACK_IMAGE = require('../assets/tecnologia.png');

export default function HomeScreen({ navigation }: any) {
  const route = useRoute<HomeRouteProp>();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const pageRef = useRef(0);
  const isFetchingRef = useRef(false);
  const getItemMutation = getAllItems();

  const fetchPosts = async (pageToFetch: number, resetList = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (resetList) {
      setRefreshing(!loading);
      pageRef.current = 0;
    }

    try {
      const response = await getItemMutation.mutateAsync(pageToFetch);
      const items = _parseItems(response);
      setPosts(current => resetList ? items : [...current, ...items]);
      if (response.length > 0) pageRef.current = pageToFetch;
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      isFetchingRef.current = false;
    }
  };

  useFocusEffect(useCallback(() => {
    const id = route.params?.id;
    if (id) setPosts(current => current.filter(post => post.id !== id));
  }, [route.params?.id]));

  useEffect(() => {
    fetchPosts(0, true);
    getUser().then(user => setUserName(user?.userName || '')).catch(error => {
      console.error('Error loading user:', error);
    });
  }, [navigation]);

  useEffect(() => {
    const itemId = route.params?.itemId;
    if (!itemId || loading) return;
    const post = posts.find(current => current.id === itemId);
    navigation.setParams({ itemId: undefined });
    navigation.navigate('DescriptionQuestion', { post, itemId });
  }, [loading, navigation, posts, route.params?.itemId]);

  const feed: HomeFeedItem[] = [];
  posts.forEach((post, index) => {
    feed.push({ type: 'post', post });
    if ((index + 1) % 5 === 0) feed.push({ type: 'ad', id: `ad-after-${post.id}` });
  });

  const openPost = (post: PostItem) => navigation.navigate('OfferParamItem', { post });

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={feed}
        keyExtractor={item => item.type === 'ad' ? item.id : item.post.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.brand}>↔ swapp<Text style={styles.brandAccent}>me</Text></Text>
            <Text style={styles.hello}>{userName ? `Hola, ${userName}` : 'Hola'}</Text>
            <Text style={styles.heading}>Encuentra tu{'\n'}<Text style={styles.headingAccent}>próximo intercambio.</Text></Text>
            {posts.length > 0 && <Text style={styles.sectionTitle}>Explora artículos</Text>}
          </View>
        }
        ListEmptyComponent={loading ? (
          <ActivityIndicator style={styles.emptyState} size="large" color="#FF705E" />
        ) : (
          <Text style={styles.emptyText}>Aún no hay artículos disponibles.</Text>
        )}
        renderItem={({ item }) => {
          if (item.type === 'ad') return <AdContainer slotId={item.id} />;
          const post = item.post;
          const isDonation = post.type === itemTypes.DONATION;
          return (
            <TouchableOpacity onPress={() => openPost(post)} accessibilityRole="button" accessibilityLabel={`Ver ${post.offer || 'artículo'}`}>
              <ImageBackground source={post.images || FALLBACK_IMAGE} style={styles.featured} imageStyle={styles.featuredImage}>
                <View style={[styles.featuredOverlay, isDonation && styles.donationOverlay]}>
                  <Text style={[styles.badge, isDonation && styles.donationBadge]}>
                    {isDonation ? 'Donación' : 'Intercambio'}
                  </Text>
                  <Text style={styles.featuredTitle} numberOfLines={2}>{post.offer || 'Artículo sin título'}</Text>
                  {isDonation ? (
                    <Text style={styles.featuredDetail} numberOfLines={1}>Disponible para donar</Text>
                  ) : !!post.search && (
                    <Text style={styles.featuredDetail} numberOfLines={1}>Busca: {post.search}</Text>
                  )}
                  <Text style={styles.featuredDetail} numberOfLines={1}>{post.user?.userName || 'Usuario'} · {post.placeToChange || 'Bolivia'}</Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          );
        }}
        onEndReached={() => { if (!loading && posts.length > 0) fetchPosts(pageRef.current + 1); }}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchPosts(0, true)} tintColor="#FF705E" colors={['#FF705E']} />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEFA' },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  brand: { color: '#112A2A', fontSize: 20, fontWeight: '800', marginTop: 12 },
  brandAccent: { color: '#FF705E' },
  hello: { color: '#607069', fontSize: 15, marginTop: 28 },
  heading: { color: '#112A2A', fontFamily: 'serif', fontSize: 32, fontWeight: '700', letterSpacing: -1, lineHeight: 36, marginTop: 10 },
  headingAccent: { color: '#E45C4B', fontStyle: 'italic' },
  sectionTitle: { color: '#112A2A', fontSize: 20, fontWeight: '700', marginBottom: 14, marginTop: 28 },
  featured: { backgroundColor: '#173B31', height: 230, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 18, marginBottom: 16 },
  featuredImage: { borderRadius: 18 },
  featuredOverlay: { alignItems: 'flex-start', backgroundColor: 'rgba(17, 42, 42, 0.68)', padding: 16 },
  donationOverlay: { backgroundColor: 'rgba(76, 39, 34, 0.86)' },
  badge: { backgroundColor: '#C9F3DF', borderRadius: 7, color: '#173B31', fontSize: 11, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 5 },
  donationBadge: { backgroundColor: '#FFE3D6', color: '#7C3526', fontSize: 14, paddingHorizontal: 12, paddingVertical: 7 },
  featuredTitle: { color: '#FFFFFF', fontFamily: 'serif', fontSize: 23, fontWeight: '700', marginTop: 7 },
  featuredDetail: { color: '#FFFFFF', fontSize: 13, marginTop: 3 },
  emptyState: { marginTop: 32 },
  emptyText: { color: '#71807A', fontSize: 15, marginTop: 32, textAlign: 'center' },
});
