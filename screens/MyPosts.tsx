import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostItem } from './HomeScreen';
import { getAllMyItems } from '../hooks/createItemHook';
import { _parseItems } from '../utils/PostParsing';

export type RootStackParamList = {
  MyPosts: undefined;
  SinglePost: { post: any; isOffertable: boolean; hideActions?: boolean; showQuestions?: boolean; fromMyPosts?: boolean };
};
type Props = NativeStackScreenProps<RootStackParamList, 'MyPosts'>;
type Tab = 'active' | 'progress' | 'finished';

const tabs: { id: Tab; label: string }[] = [
  { id: 'active', label: 'Activas' },
  { id: 'progress', label: 'En progreso' },
  { id: 'finished', label: 'Finalizadas' },
];

const bucket = (status?: string): Tab => {
  const value = (status || 'open').toLowerCase();
  if (value === 'open') return 'active';
  if (value === 'pending') return 'progress';
  return 'finished';
};

const statusInfo = (status?: string) => {
  const value = (status || 'open').toLowerCase();
  if (value === 'pending') return { label: 'Oferta recibida', style: styles.pending };
  if (value === 'accepted') return { label: 'Aceptado', style: styles.accepted };
  if (value === 'swapped' || value === 'completed') return { label: 'Finalizado', style: styles.swapped };
  return { label: 'Activa', style: styles.open };
};

const MyPostsScreen: React.FC<Props> = ({ navigation }) => {
  const mutation = getAllMyItems();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [refreshing, setRefreshing] = useState(true);
  const [tab, setTab] = useState<Tab>('active');

  const load = async () => {
    setRefreshing(true);
    try {
      setPosts(_parseItems(await mutation.mutateAsync()));
    } catch (error) {
      console.log('Unable to load my items:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const visiblePosts = posts.filter(post => bucket(post.status) === tab);
  const countFor = (tabId: Tab) => posts.filter(post => bucket(post.status) === tabId).length;

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>MI ESPACIO</Text>
        <Text style={styles.title}>Mis publicaciones</Text>
        <Text style={styles.subtitle}>Gestiona tus artículos y tus intercambios.</Text>
      </View>

      <View style={styles.tabBar}>
        {tabs.map(item => (
          <TouchableOpacity key={item.id} style={[styles.tab, tab === item.id && styles.tabSelected]} onPress={() => setTab(item.id)} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }}>
            <Text style={[styles.tabText, tab === item.id && styles.tabTextSelected]}>{item.label}</Text>
            <Text style={[styles.count, tab === item.id && styles.countSelected]}>{countFor(item.id)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {refreshing ? <View style={styles.center}><ActivityIndicator color="#FF705E" /></View> : (
        <FlatList
          data={visiblePosts}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          columnWrapperStyle={visiblePosts.length > 1 ? styles.row : undefined}
          contentContainerStyle={[styles.list, !visiblePosts.length && styles.emptyList]}
          renderItem={({ item }) => <PostCard item={item} onPress={() => navigation.navigate('SinglePost', { post: item, isOffertable: false, hideActions: true, showQuestions: true, fromMyPosts: true })} />}
          ListEmptyComponent={<EmptyState tab={tab} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor="#FF705E" />}
        />
      )}
    </View>
  );
};

const PostCard = ({ item, onPress }: { item: PostItem; onPress: () => void }) => {
  const status = statusInfo(item.status);
  const muted = (item.status || '').toLowerCase() === 'pending';
  return (
    <TouchableOpacity style={[styles.card, muted && styles.cardPending]} onPress={onPress} activeOpacity={0.86}>
      <View style={styles.imageWrap}>
        <Image source={item.images} style={[styles.image, muted && styles.imagePending]} />
        <View style={[styles.badge, status.style]}><Text style={styles.badgeText}>{status.label}</Text></View>
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, muted && styles.mutedText]} numberOfLines={1}>{item.offer || 'Artículo sin título'}</Text>
        <Text style={[styles.cardMeta, muted && styles.mutedText]} numberOfLines={1}>{item.search ? 'Por ' + item.search : 'Intercambio'}</Text>
      </View>
    </TouchableOpacity>
  );
};

const EmptyState = ({ tab }: { tab: Tab }) => {
  const copy = tab === 'active'
    ? ['No tienes publicaciones activas', 'Crea un artículo para empezar a intercambiar.']
    : tab === 'progress'
      ? ['No hay intercambios en progreso', 'Aquí verás las ofertas recibidas.']
      : ['Aún no hay intercambios finalizados', 'Los artículos intercambiados aparecerán aquí.'];
  return <View style={styles.empty}><View style={styles.emptyIcon}><Feather name={tab === 'finished' ? 'check' : 'package'} size={24} color="#6B8178" /></View><Text style={styles.emptyTitle}>{copy[0]}</Text><Text style={styles.emptyCopy}>{copy[1]}</Text></View>;
};

export default MyPostsScreen;

const styles = StyleSheet.create({
  container: { backgroundColor: '#FFFEFA', flex: 1 }, heading: { paddingHorizontal: 24, paddingTop: 24 },
  kicker: { color: '#E26151', fontSize: 11, fontWeight: '700', letterSpacing: 1.1 }, title: { color: '#112A2A', fontSize: 30, fontWeight: '700', letterSpacing: -1, marginTop: 5 }, subtitle: { color: '#64736D', fontSize: 14, lineHeight: 20, marginTop: 5 },
  tabBar: { borderBottomColor: '#E2E9E4', borderBottomWidth: 1, flexDirection: 'row', marginTop: 24, paddingHorizontal: 16 }, tab: { alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center', minHeight: 48, paddingBottom: 10 }, tabSelected: { borderBottomColor: '#FF705E', borderBottomWidth: 3 }, tabText: { color: '#75837D', fontSize: 13, fontWeight: '600' }, tabTextSelected: { color: '#112A2A', fontWeight: '700' }, count: { backgroundColor: '#EDF2EE', borderRadius: 9, color: '#75837D', fontSize: 10, fontWeight: '700', marginLeft: 5, overflow: 'hidden', paddingHorizontal: 5, paddingVertical: 2 }, countSelected: { backgroundColor: '#FFE0DA', color: '#C95141' },
  list: { padding: 16, paddingBottom: 28 }, row: { gap: 12 }, card: { backgroundColor: '#fff', borderColor: '#E1E9E3', borderRadius: 16, borderWidth: 1, flex: 1, marginBottom: 12, maxWidth: '48.4%', overflow: 'hidden' }, cardPending: { backgroundColor: '#F0F2F1', borderColor: '#E1E4E2' }, imageWrap: { height: 132, position: 'relative' }, image: { height: '100%', width: '100%' }, imagePending: { opacity: 0.36 },
  badge: { borderRadius: 10, left: 8, paddingHorizontal: 8, paddingVertical: 4, position: 'absolute', top: 8 }, open: { backgroundColor: '#D8F2E3' }, pending: { backgroundColor: '#D9DEDC' }, accepted: { backgroundColor: '#FFE1B4' }, swapped: { backgroundColor: '#D8EDE5' }, badgeText: { color: '#29483D', fontSize: 10, fontWeight: '700' }, cardContent: { padding: 11 }, cardTitle: { color: '#112A2A', fontSize: 14, fontWeight: '700' }, cardMeta: { color: '#6B7973', fontSize: 12, marginTop: 4 }, mutedText: { color: '#7B8580' },
  center: { alignItems: 'center', flex: 1, justifyContent: 'center' }, emptyList: { flexGrow: 1 }, empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 38 }, emptyIcon: { alignItems: 'center', backgroundColor: '#E7F4EC', borderRadius: 25, height: 50, justifyContent: 'center', width: 50 }, emptyTitle: { color: '#112A2A', fontSize: 16, fontWeight: '700', marginTop: 15, textAlign: 'center' }, emptyCopy: { color: '#6B7973', fontSize: 13, lineHeight: 19, marginTop: 7, textAlign: 'center' },
});
