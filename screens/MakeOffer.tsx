import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { NavigationProp, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import OfferComment from '../components/OfferComment';
import { getAllMyItems, setOfferAItem } from '../hooks/createItemHook';
import { ItemResponse } from '../services/CreateUserService';
import { RootStackParamList } from './DescriptionScreen';
import { TabParamList } from './Tabs';

type Props = NativeStackScreenProps<RootStackParamList, 'MakeOffer'>;
const FALLBACK_IMAGE = require('../assets/tecnologia.png');

const MakeOffer: React.FC<Props> = ({ navigation, route }) => {
  const getItemsMutation = getAllMyItems();
  const createOfferMutation = setOfferAItem();
  const [items, setItems] = useState<ItemResponse[]>([]);
  const [selected, setSelected] = useState<ItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showComment, setShowComment] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await getItemsMutation.mutateAsync();
      const openItems = response.filter(item => item.status === 'open');
      setItems(openItems);
      setSelected(current => current.filter(item => openItems.some(openItem => openItem.id === item.id)));
    } catch (error) {
      console.error('Unable to load items for offer:', error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadItems(); }, [loadItems]));

  const openItemCreation = () => {
    const parent = navigation.getParent<NavigationProp<TabParamList>>();
    const parentState = parent?.getState();
    const originTab = parentState?.routes[parentState.index]?.name;
    parent?.navigate('Search', {
      screen: 'ItemForm',
      params: { returnToTab: originTab === 'Portal' ? 'Portal' : 'Home' },
    });
  };

  const toggleItem = (item: ItemResponse) => {
    setSelected(current => current.some(value => value.id === item.id)
      ? current.filter(value => value.id !== item.id)
      : [...current, item]);
  };

  const openComment = () => {
    if (!selected.length || submitting) {
      Alert.alert('Elige un artículo', items.length ? 'Selecciona al menos un artículo para continuar.' : 'No tienes publicaciones activas para ofrecer.');
      return;
    }
    setShowComment(true);
  };

  const submit = async (comment?: string) => {
    if (!selected.length || submitting) return;
    setShowComment(false);
    setSubmitting(true);
    try {
      await createOfferMutation.mutateAsync({ itemOffered: route.params.post.id, myItems: selected.map(item => item.id), comment: comment ?? '', status: 'pending' });
      navigation.popTo('Dashboard', { id: route.params.post.id });
    } catch (error) {
      console.error('MakeOffer error:', error);
      Alert.alert('No pudimos enviar la propuesta', 'Inténtalo nuevamente en unos momentos.');
    } finally {
      setSubmitting(false);
    }
  };

  return <SafeAreaView style={styles.container}>
    <OfferComment visible={showComment} onCancel={() => setShowComment(false)} onAccept={submit} />
    <View style={styles.header}><TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}><Feather name="arrow-left" size={21} color="#112A2A" /></TouchableOpacity><Text style={styles.headerTitle}>Tu propuesta</Text><View style={styles.spacer} /></View>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>¿Qué le ofreces a {route.params.post.user?.userName || 'esta persona'}?</Text>
      <Text style={styles.subtitle}>Elige uno o más de tus artículos para empezar una buena conversación.</Text>
      <Text style={styles.sectionLabel}>TUS ARTÍCULOS ACTIVOS</Text>
      {loading ? <View style={styles.loading}><ActivityIndicator color="#FF705E" /></View> : loadError ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No pudimos cargar tus artículos</Text>
          <Text style={styles.emptyCopy}>Inténtalo nuevamente en unos momentos.</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => void loadItems()}>
            <Text style={styles.emptyButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? <EmptyState onCreate={openItemCreation} /> : items.map(item => <ItemCard key={item.id} item={item} selected={selected.some(value => value.id === item.id)} onPress={() => toggleItem(item)} />)}
    </ScrollView>
    <View style={styles.footer}><TouchableOpacity style={[styles.submitButton, (!selected.length || submitting || loading || loadError) && styles.submitDisabled]} onPress={openComment} disabled={submitting || loading || loadError}>{submitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>{selected.length ? 'Enviar propuesta' : 'Elige un artículo para continuar'}</Text>}</TouchableOpacity></View>
  </SafeAreaView>;
};

const ItemCard = ({ item, selected, onPress }: { item: ItemResponse; selected: boolean; onPress: () => void }) => {
  const uri = item.images?.[Object.keys(item.images)[0]];
  return <TouchableOpacity style={[styles.itemCard, selected && styles.itemSelected]} onPress={onPress}><Image source={uri ? { uri } : FALLBACK_IMAGE} style={styles.itemImage} /><View style={styles.itemCopy}><Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text><Text style={styles.itemMeta}>Publicado para intercambio</Text></View><View style={[styles.check, selected && styles.checkSelected]}>{selected && <Feather name="check" size={16} color="#FFFFFF" />}</View></TouchableOpacity>;
};
const EmptyState = ({ onCreate }: { onCreate: () => void }) => (
  <View style={styles.empty}>
    <Feather name="package" size={24} color="#6B8178" />
    <Text style={styles.emptyTitle}>No tienes artículos activos</Text>
    <Text style={styles.emptyCopy}>Publica un artículo antes de enviar una propuesta.</Text>
    <TouchableOpacity style={styles.emptyButton} onPress={onCreate}>
      <Text style={styles.emptyButtonText}>Publicar un artículo</Text>
    </TouchableOpacity>
  </View>
);
export default MakeOffer;

const styles = StyleSheet.create({
  emptyButton: { backgroundColor: '#112A2A', borderRadius: 10, marginTop: 16, paddingHorizontal: 18, paddingVertical: 12 },
  emptyButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  container:{backgroundColor:'#FFFEFA',flex:1},header:{alignItems:'center',flexDirection:'row',height:58,justifyContent:'space-between',paddingHorizontal:16},backButton:{alignItems:'center',height:44,justifyContent:'center',width:44},headerTitle:{color:'#112A2A',fontSize:16,fontWeight:'700'},spacer:{width:44},content:{padding:24,paddingBottom:112},title:{color:'#112A2A',fontSize:29,fontWeight:'700',letterSpacing:-1,lineHeight:33},subtitle:{color:'#64736D',fontSize:15,lineHeight:21,marginTop:10},sectionLabel:{color:'#65746D',fontSize:11,fontWeight:'700',letterSpacing:1.05,marginBottom:8,marginTop:25},itemCard:{alignItems:'center',backgroundColor:'#FFFFFF',borderColor:'#DCE5DF',borderRadius:13,borderWidth:1,flexDirection:'row',marginBottom:10,padding:8},itemSelected:{backgroundColor:'#F4FCF7',borderColor:'#112A2A',borderWidth:2},itemImage:{borderRadius:8,height:52,width:52},itemCopy:{flex:1,marginLeft:10},itemTitle:{color:'#112A2A',fontSize:14,fontWeight:'700'},itemMeta:{color:'#74827C',fontSize:12,marginTop:4},check:{alignItems:'center',borderColor:'#B8C7BF',borderRadius:11,borderWidth:1,height:22,justifyContent:'center',width:22},checkSelected:{backgroundColor:'#112A2A',borderColor:'#112A2A'},loading:{alignItems:'center',paddingVertical:32},empty:{alignItems:'center',backgroundColor:'#F4F8F5',borderRadius:13,padding:23},emptyTitle:{color:'#112A2A',fontSize:15,fontWeight:'700',marginTop:9},emptyCopy:{color:'#71807A',fontSize:13,lineHeight:19,marginTop:4,textAlign:'center'},messageLink:{alignItems:'center',flexDirection:'row',gap:7,marginTop:8,minHeight:42},messageText:{color:'#D65343',fontSize:14,fontWeight:'700'},footer:{backgroundColor:'#FFFEFA',borderTopColor:'#E1E9E3',borderTopWidth:1,padding:16},submitButton:{alignItems:'center',backgroundColor:'#112A2A',borderRadius:12,height:52,justifyContent:'center'},submitDisabled:{opacity:.55},submitText:{color:'#FFFFFF',fontSize:15,fontWeight:'700'},
});
