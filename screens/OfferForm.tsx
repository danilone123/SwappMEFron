import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AntDesign, Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from './DescriptionScreen';
import { createQuestionForItem, getQuestionsForItem, updateFollowItem } from '../hooks/createItemHook';
import { getItemById, Question } from '../services/CreateUserService';
import { colors } from '../styles';
import ShareItem from '../components/ShareItem';
import { itemTypes } from '../utils/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'OfferParamItem'>;
const FALLBACK_IMAGE = require('../assets/tecnologia.png');

const OfferForm: React.FC<Props> = ({ navigation, route }) => {
  const post = route.params.post;
  const isDonation = post.type === itemTypes.DONATION;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [sendError, setSendError] = useState(false);
  const [follows, setFollows] = useState(post.follow);
  const [followLoading, setFollowLoading] = useState(true);
  const followMutation = updateFollowItem();
  const createQuestionMutation = createQuestionForItem();
  const { mutateAsync: fetchQuestions } = getQuestionsForItem();
  useLayoutEffect(() => { navigation.setOptions({ headerShown: false }); }, [navigation]);

  useEffect(() => {
    let active = true;
    setFollows(post.follow);
    setFollowLoading(true);
    getItemById(post.id)
      .then(item => {
        if (active && item.follow !== undefined) setFollows(item.follow);
      })
      .catch(error => console.error('Error loading follow status:', error))
      .finally(() => {
        if (active) setFollowLoading(false);
      });
    return () => { active = false; };
  }, [post.id, post.follow]);

  const handleFollow = async () => {
    if (followLoading || followMutation.isPending) return;
    try {
      await followMutation.mutateAsync({ itemId: post.id, follows: !follows });
      setFollows(!follows);
    } catch (error) {
      console.error('Error updating follow status:', error);
      Alert.alert('Error', 'No se pudo actualizar el seguimiento. Inténtalo nuevamente.');
    }
  };

  useEffect(() => {
    let active = true;
    setQuestions([]);
    setQuestionsLoading(true);
    setQuestionsError(false);
    fetchQuestions(post.id)
      .then(result => {
        if (active) setQuestions(result);
      })
      .catch(error => {
        console.error('Error loading item questions:', error);
        if (active) setQuestionsError(true);
      })
      .finally(() => {
        if (active) setQuestionsLoading(false);
      });
    return () => { active = false; };
  }, [fetchQuestions, post.id]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSubscription = Keyboard.addListener('keyboardDidShow', event => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const sendQuestion = async () => {
    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion || createQuestionMutation.isPending) return;

    setSendError(false);
    try {
      await createQuestionMutation.mutateAsync({
        itemId: post.id,
        questionText: { questionText: trimmedQuestion },
      });
      setQuestions(current => [...current, {
        userName: 'Tú',
        userID: 0,
        userQuestion: trimmedQuestion,
        userQuestionDate: new Date().toISOString().slice(0, 10),
        sellerName: null,
        reply: null,
        replyDate: null,
        itemDescription: post.description,
      }]);
      setQuestionsError(false);
      setQuestionText('');
    } catch (error) {
      console.error('Error creating item question:', error);
      setSendError(true);
    }
  };

  return <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Volver"><Feather name="arrow-left" size={21} color="#112A2A" /></TouchableOpacity>
      <TouchableOpacity
        style={styles.headerButton}
        onPress={handleFollow}
        disabled={followLoading || followMutation.isPending}
        accessibilityRole="button"
        accessibilityLabel={follows ? 'Dejar de seguir artículo' : 'Seguir artículo'}
        accessibilityState={{ selected: follows, disabled: followLoading || followMutation.isPending }}
      >
        {follows ? <AntDesign name="heart" size={24} color="#E15444" /> : <Feather name="heart" size={24} color="#112A2A" />}
      </TouchableOpacity>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>
      <View style={styles.imageWrap}><Image source={post.images || FALLBACK_IMAGE} style={styles.image} /></View>
      <View style={styles.body}>
        <View style={styles.meta}><Text style={[styles.badge, isDonation && styles.donationBadge]}>{isDonation ? 'Donación' : 'Intercambio'}</Text><Text style={styles.location}>⌖ {post.placeToChange || 'Bolivia'}</Text></View>
        <Text style={styles.title}>{post.offer || 'Artículo sin título'}</Text>
        <Text style={styles.description}>{post.description || 'Sin descripción disponible.'}</Text>
        {isDonation && <Text style={styles.donationHint}>¿Te interesa? Haz una pregunta para contactar a quien lo dona.</Text>}
        <View style={styles.offerActions}>
          {!isDonation && (
            <TouchableOpacity style={styles.proposeButton} onPress={() => navigation.navigate('MakeOffer', { post })}>
              <Text style={styles.proposeText}>Proponer intercambio</Text>
            </TouchableOpacity>
          )}
          <ShareItem item={post} style={styles.shareButton} iconSize={22} iconColor="#112A2A" />
        </View>
        {!isDonation && <View style={styles.wantCard}><View style={styles.wantIcon}><Text style={styles.wantIconText}>↔</Text></View><View style={styles.wantCopy}><Text style={styles.wantLabel}>LE INTERESA RECIBIR</Text><Text style={styles.wantTitle}>{post.search || 'Otros artículos para intercambiar'}</Text></View></View>}
        <View style={styles.owner}><View style={styles.avatar}><Text style={styles.avatarText}>{(post.user?.userName || 'V').slice(0, 1).toUpperCase()}</Text></View><View style={styles.ownerCopy}><Text style={styles.ownerName}>{post.user?.userName || 'Vendedor'}</Text><Text style={styles.ownerMeta}>Miembro de Swappme</Text></View>
        {/* <Text style={styles.profileLink}>Ver perfil</Text> */}
        </View>
        <View style={styles.questionsHeader}><Text style={styles.questionsTitle}>Preguntas</Text></View>
        {questionsLoading ? (
          <ActivityIndicator style={styles.questionsState} color={colors.BLUE} />
        ) : questionsError ? (
          <Text style={styles.questionsState}>No se pudieron cargar las preguntas.</Text>
        ) : questions.length === 0 ? (
          <Text style={styles.questionsState}>Aún no hay preguntas.</Text>
        ) : (
          questions.map((question, index) => (
            <View style={styles.questionCard} key={`${question.userID}-${question.userQuestionDate}-${index}`}>
              <Text style={styles.questionAuthor}>{question.userName}</Text>
              <Text style={styles.questionText}>{question.userQuestion}</Text>
              <Text style={styles.date}>{formatQuestionDate(question.userQuestionDate)}</Text>
              {question.reply && (
                <View style={styles.replyContainer}>
                  <Text style={styles.replyAuthor}>{question.sellerName ?? 'Vendedor'}</Text>
                  <Text style={styles.replyText}>{question.reply}</Text>
                  {question.replyDate && <Text style={styles.date}>{formatQuestionDate(question.replyDate)}</Text>}
                </View>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
    <View style={[styles.composer, Platform.OS === 'android' && keyboardHeight > 0 && { marginBottom: keyboardHeight }]}>
      {sendError && <Text style={styles.sendError}>No se pudo enviar la pregunta. Inténtalo nuevamente.</Text>}
      <View style={styles.composerRow}>
        <TextInput
          value={questionText}
          onChangeText={setQuestionText}
          placeholder="¡Pregunta lo que necesites saber!"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, (createQuestionMutation.isPending || questionsLoading) && styles.sendButtonDisabled]}
          onPress={sendQuestion}
          disabled={createQuestionMutation.isPending || questionsLoading}
          accessibilityRole="button"
          accessibilityLabel="Enviar pregunta"
        >
          {createQuestionMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <><Feather name="send" size={16} color="#FFFFFF" /><Text style={styles.sendButtonText}>Enviar</Text></>
          )}
        </TouchableOpacity>
      </View>
    </View>
    </KeyboardAvoidingView>
  </SafeAreaView>;
};
export default OfferForm;

const formatQuestionDate = (date: string) =>
  new Date(date)
    .toLocaleDateString('es-BO', { day: '2-digit', month: 'long', year: 'numeric' })
    .replace(/ de /g, ' ');

const styles = StyleSheet.create({
  donationBadge: { backgroundColor: '#FFE3D6', color: '#7C3526' },
  donationHint: { color: '#607069', fontSize: 14, lineHeight: 20, marginTop: 12 },
  offerActions: { flexDirection: 'row', gap: 16, marginTop: 20 },
  composer: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E5E5', padding: 10 },
  composerRow: { flexDirection: 'row', alignItems: 'flex-end' },
  input: { flex: 1, minHeight: 42, maxHeight: 100, borderWidth: 1, borderColor: '#D5D5D5', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9, color: '#262626' },
  sendButton: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center', backgroundColor: colors.BLUE, borderRadius: 8, marginLeft: 8, paddingHorizontal: 12, gap: 5 },
  sendButtonText: { color: '#FFFFFF', fontWeight: '700' },
  sendButtonDisabled: { opacity: 0.7 },
  sendError: { color: '#B33A2C', marginBottom: 8 },
  questionsState: { color: '#71807A', marginTop: 16 },
  questionCard: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 14, marginTop: 10 },
  questionAuthor: { fontSize: 15, fontWeight: '700', color: '#262626' },
  questionText: { fontSize: 16, color: '#262626', marginTop: 4 },
  date: { fontSize: 12, color: '#777777', marginTop: 6 },
  replyContainer: { borderLeftWidth: 3, borderLeftColor: colors.BLUE, marginTop: 12, paddingLeft: 10 },
  replyAuthor: { fontSize: 14, fontWeight: '700', color: colors.BLUE },
  replyText: { fontSize: 16, color: '#262626', marginTop: 4 },
  container:{backgroundColor:'#FFFEFA',flex:1},header:{alignItems:'center',flexDirection:'row',height:58,justifyContent:'space-between',paddingHorizontal:16},headerButton:{alignItems:'center',height:44,justifyContent:'center',width:44},content:{paddingBottom:94},imageWrap:{height:298,position:'relative'},image:{height:'100%',width:'100%'},imageCount:{backgroundColor:'#FFFFFF',borderRadius:20,bottom:18,left:22,paddingHorizontal:13,paddingVertical:8,position:'absolute'},imageCountText:{color:'#112A2A',fontSize:14,fontWeight:'600'},body:{padding:24},meta:{alignItems:'center',flexDirection:'row',justifyContent:'space-between'},badge:{backgroundColor:'#C9F3DF',borderRadius:11,color:'#173B31',fontSize:12,fontWeight:'700',letterSpacing:.5,overflow:'hidden',paddingHorizontal:11,paddingVertical:7},location:{color:'#71807A',fontSize:13},title:{color:'#112A2A',fontFamily:'serif',fontSize:36,fontWeight:'700',letterSpacing:-1.4,lineHeight:41,marginTop:17},description:{color:'#607069',fontSize:16,lineHeight:24,marginTop:16},wantCard:{alignItems:'center',backgroundColor:'#EAF8F1',borderRadius:20,flexDirection:'row',marginTop:25,padding:20},wantIcon:{alignItems:'center',backgroundColor:'#FF705E',borderRadius:15,height:56,justifyContent:'center',width:56},wantIconText:{color:'#FFFFFF',fontSize:24,fontWeight:'700'},wantCopy:{flex:1,marginLeft:17},wantLabel:{color:'#65746D',fontSize:11,letterSpacing:1},wantTitle:{color:'#112A2A',fontSize:17,fontWeight:'700',lineHeight:25,marginTop:7},owner:{alignItems:'center',borderBottomColor:'#D8E1DB',borderBottomWidth:1,borderTopColor:'#D8E1DB',borderTopWidth:1,flexDirection:'row',marginTop:30,paddingVertical:20},avatar:{alignItems:'center',backgroundColor:'#F4C9A4',borderRadius:28,height:55,justifyContent:'center',width:55},avatarText:{color:'#233F36',fontSize:20,fontWeight:'700'},ownerCopy:{flex:1,marginLeft:15},ownerName:{color:'#112A2A',fontSize:17,fontWeight:'700'},ownerMeta:{color:'#71807A',fontSize:13,marginTop:6},profileLink:{color:'#E15444',fontSize:14,fontWeight:'700'},questionsHeader:{alignItems:'center',flexDirection:'row',justifyContent:'space-between',marginTop:28},questionsTitle:{color:'#112A2A',fontSize:24,fontWeight:'700'},footer:{alignItems:'center',backgroundColor:'#FFFEFA',borderTopColor:'#D8E1DB',borderTopWidth:1,flexDirection:'row',gap:16,padding:16},proposeButton:{alignItems:'center',backgroundColor:'#FF705E',borderRadius:20,flex:1,height:60,justifyContent:'center'},proposeText:{color:'#FFFFFF',fontSize:20,fontWeight:'700'},shareButton:{alignItems:'center',backgroundColor:'#FFFFFF',borderColor:'#D8E1DB',borderRadius:20,borderWidth:1,height:60,justifyContent:'center',width:64},
});
