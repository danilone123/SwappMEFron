import React, {
    FC,
    useEffect,
    useLayoutEffect,
    useState,
  } from 'react';
  import {
    ScrollView,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
  } from 'react-native';
  import { SafeAreaView } from 'react-native-safe-area-context';
  
  import {
    NativeStackScreenProps,
  } from '@react-navigation/native-stack';
  
  import LoadingIndicator from '../components/LoadingIndicator';
  import Post from '../components/Post';
  
  import { colors, textStyles } from '../styles';
  import { getQuestionsForItem } from '../hooks/createItemHook';
  import { Question } from '../services/CreateUserService';
  
  import { PostItem } from './HomeScreen';
  
  //
  // Navigation Types
  //
  
  export type RootStackParamList = {
    SinglePost: {
      post: PostItem;
      isOffertable: boolean;
      hideActions?: boolean;
      showQuestions?: boolean;
    fromMyPosts?: boolean;
    };
  };
  
  type Props = NativeStackScreenProps<
    RootStackParamList,
    'SinglePost'
  >;
  
  //
  // Models
  //
  
  const SinglePostScreen: FC<Props> = ({
    navigation,
    route,
  }) => {
  
    const [itemSelected, setItemSelected] =
      useState<PostItem | null>(null);
  
    const [isMessagesModalOpen, setIsMessagesModalOpen] =
      useState(false);
  
    const [isOffertable, setIsOffertable] =
      useState(false);

    const [questions, setQuestions] = useState<Question[]>([]);
    const getQuestionsMutation = getQuestionsForItem();
  
    //
    // Initial Data
    //
    useEffect(() => {
      setItemSelected(route.params.post);
      setIsOffertable(route.params.isOffertable);
    }, [route.params]);

    useEffect(() => {
      if (!route.params.showQuestions || !route.params.post?.id) {
        setQuestions([]);
        return;
      }

      getQuestionsMutation.mutateAsync(route.params.post.id)
        .then(list => setQuestions(list))
        .catch(error => {
          console.error('Error loading item questions:', error);
          setQuestions([]);
        });
    }, [route.params.post?.id, route.params.showQuestions]);
  
    //
    // Header Actions
    //
    // useLayoutEffect(() => {
    //   navigation.setOptions({
    //     headerRight: () => (
    //       <TouchableOpacity
    //         style={styles.offerButton}
    //         onPress={() => {
    //           // TODO: implement submit offer
    //           console.log('Offer clicked');
    //         }}
    //       >
    //         <Text
    //           style={[
    //             textStyles.link,
    //             { fontSize: 16 },
    //           ]}
    //         >
    //           Ofertar
    //         </Text>
    //       </TouchableOpacity>
    //     ),
    //   });
    // }, [navigation]);
  
    const handleCloseMessages = (
      numberComments: number,
    ) => {
      setIsMessagesModalOpen(false);
  
      setItemSelected(prev =>
        prev
          ? {
              ...prev,
              numberComments,
            }
          : prev,
      );
    };

    if (route.params.fromMyPosts) {
      return (
        <MyPostDetail
          post={itemSelected}
          navigation={navigation}
          questions={questions}
          isLoadingQuestions={getQuestionsMutation.isPending}
        />
      );
    }
  
    return (
      <ScrollView style={styles.container}>
        {/* <ChatModal
          currentUser={userSettings.settings}
          itemId={itemSelected?.id ?? ''}
          isOpen={isMessagesModalOpen}
          onClose={handleCloseMessages}
        /> */}
  
        <View style={styles.postSelectedContainer}>
          {!itemSelected ? (
            <LoadingIndicator />
          ) : (
            <>
              <Post
                post={itemSelected}
                navigation={navigation}
                isOffertable={isOffertable}
                hideActions={route.params.hideActions === true}
                token="mock-token"
                refreshToken="mock-refresh-token"
              //   openMessagesModal={() =>
              //     setIsMessagesModalOpen(true)
              //   }
              />

              {route.params.showQuestions && (
                <View style={styles.questionsSection}>
                  <Text style={styles.sectionTitle}>Preguntas</Text>

                  {getQuestionsMutation.isPending ? (
                    <LoadingIndicator />
                  ) : questions.length === 0 ? (
                    <Text style={styles.emptyQuestionsText}>
                      Aún no hay preguntas para este artículo.
                    </Text>
                  ) : (
                    questions.map((question, index) => (
                      <View
                        style={styles.questionCard}
                        key={String(question.id ?? `${question.userID}-${question.userQuestionDate}-${index}`)}
                      >
                        <Text style={styles.questionAuthor}>{question.userName}</Text>
                        <Text style={styles.questionText}>{question.userQuestion}</Text>
                        <Text style={styles.date}>{formatQuestionDate(question.userQuestionDate)}</Text>

                        {question.reply && (
                          <View style={styles.replyContainer}>
                            <Text style={styles.replyAuthor}>{question.sellerName ?? 'Vendedor'}</Text>
                            <Text style={styles.replyText}>{question.reply}</Text>
                            {question.replyDate && (
                              <Text style={styles.date}>{formatQuestionDate(question.replyDate)}</Text>
                            )}
                          </View>
                        )}
                      </View>
                    ))
                  )}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    );
  };
  
  export default SinglePostScreen;

  const MyPostDetail = ({ post, navigation, questions, isLoadingQuestions }: {
    post: PostItem | null;
    navigation: any;
    questions: Question[];
    isLoadingQuestions: boolean;
  }) => {
    if (!post) return <View style={myPostStyles.loading}><LoadingIndicator /></View>;

    const status = (post.status || 'open').toLowerCase();
    const statusLabel = status === 'pending' ? 'Oferta recibida' : status === 'accepted' ? 'Aceptado' : status === 'swapped' || status === 'completed' ? 'Finalizado' : 'Activa';
    const statusStyle = status === 'pending' ? myPostStyles.pendingBadge : status === 'accepted' ? myPostStyles.acceptedBadge : status === 'swapped' || status === 'completed' ? myPostStyles.finishedBadge : myPostStyles.activeBadge;

    return (
      <SafeAreaView style={myPostStyles.safeArea} edges={['top']}>
      <ScrollView style={myPostStyles.container} contentContainerStyle={myPostStyles.content} showsVerticalScrollIndicator={false}>
        <View style={myPostStyles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={myPostStyles.backButton} accessibilityRole="button" accessibilityLabel="Volver" hitSlop={8}>
            <Text style={myPostStyles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={myPostStyles.topTitle}>Mi publicación</Text>
          <View style={myPostStyles.topSpacer} />
        </View>
        <View style={myPostStyles.imageWrap}>
          <Image source={post.images} style={[myPostStyles.image, status === 'pending' && myPostStyles.pendingImage]} />
          <View style={[myPostStyles.statusBadge, statusStyle]}><Text style={myPostStyles.statusText}>{statusLabel}</Text></View>
        </View>
        <View style={myPostStyles.main}>
          <Text style={myPostStyles.eyebrow}>PUBLICACIÓN</Text>
          <Text style={myPostStyles.title}>{post.offer || 'Artículo sin título'}</Text>
          {post.search ? <Text style={myPostStyles.wanted}>Busca: {post.search}</Text> : null}
          <Text style={myPostStyles.description}>{post.description || 'Sin descripción disponible.'}</Text>
          {status === 'open' ? <View style={myPostStyles.openMessage}><Text style={myPostStyles.openMessageIcon}>↔</Text><Text style={myPostStyles.openMessageText}>Este artículo está activo y puedes usarlo para hacer un swapp.</Text></View> : null}
          <View style={myPostStyles.infoCard}>
            <View><Text style={myPostStyles.infoLabel}>LUGAR DE INTERCAMBIO</Text><Text style={myPostStyles.infoValue}>{post.placeToChange || 'Bolivia'}</Text></View>
            <View style={myPostStyles.dot} />
            <View><Text style={myPostStyles.infoLabel}>ESTADO</Text><Text style={myPostStyles.infoValue}>{statusLabel}</Text></View>
          </View>
          <View style={myPostStyles.questions}>
            <Text style={myPostStyles.questionsTitle}>Preguntas</Text>
            {isLoadingQuestions ? <LoadingIndicator /> : questions.length === 0 ? <Text style={myPostStyles.emptyQuestions}>Aún no hay preguntas para este artículo.</Text> : questions.map((question, index) => <View style={myPostStyles.questionCard} key={String(question.id ?? index)}><Text style={myPostStyles.questionAuthor}>{question.userName}</Text><Text style={myPostStyles.questionText}>{question.userQuestion}</Text>{question.reply ? <View style={myPostStyles.reply}><Text style={myPostStyles.replyLabel}>TU RESPUESTA</Text><Text style={myPostStyles.questionText}>{question.reply}</Text></View> : null}</View>)}
          </View>
        </View>
      </ScrollView>
      </SafeAreaView>
    );
  };

  const formatQuestionDate = (date: string) => {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate
      .toLocaleDateString('es-BO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
      .replace(/ de /g, ' ');
  };
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5F5F5',
    },
  
    postSelectedContainer: {
      flex: 1,
      width: '100%',
      backgroundColor: 'white',
      marginBottom: 5,
    },

    questionsSection: {
      backgroundColor: '#F5F5F5',
      padding: 16,
      paddingBottom: 32,
    },

    sectionTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: '#202020',
      marginBottom: 10,
    },

    emptyQuestionsText: {
      ...textStyles.pharagrah,
      color: '#777777',
    },

    questionCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 10,
      padding: 14,
      marginBottom: 10,
    },

    questionAuthor: { fontSize: 15, fontWeight: '700', color: '#262626' },
    questionText: { fontSize: 16, color: '#262626', marginTop: 4 },
    date: { fontSize: 12, color: '#777777', marginTop: 6 },
    replyContainer: { borderLeftWidth: 3, borderLeftColor: colors.BLUE, marginTop: 12, paddingLeft: 10 },
    replyAuthor: { fontSize: 14, fontWeight: '700', color: colors.BLUE },
    replyText: { fontSize: 16, color: '#262626', marginTop: 4 },
  
    offerButton: {
      paddingRight: 20,
    },
  });

  const myPostStyles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFEFA' }, container: { flex: 1, backgroundColor: '#FFFEFA' }, content: { paddingBottom: 36 }, loading: { alignItems: 'center', backgroundColor: '#FFFEFA', flex: 1, justifyContent: 'center' },
    topBar: { alignItems: 'center', flexDirection: 'row', height: 60, justifyContent: 'space-between', paddingHorizontal: 16 }, backButton: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 }, backArrow: { color: '#112A2A', fontSize: 38, fontWeight: '300', marginTop: -5 }, topTitle: { color: '#112A2A', fontSize: 16, fontWeight: '700' }, topSpacer: { width: 44 },
    imageWrap: { height: 278, position: 'relative' }, image: { height: '100%', width: '100%' }, pendingImage: { opacity: 0.5 }, statusBadge: { borderRadius: 14, left: 18, paddingHorizontal: 12, paddingVertical: 6, position: 'absolute', top: 16 }, activeBadge: { backgroundColor: '#D8F2E3' }, pendingBadge: { backgroundColor: '#D9DEDC' }, acceptedBadge: { backgroundColor: '#FFE1B4' }, finishedBadge: { backgroundColor: '#D8EDE5' }, statusText: { color: '#29483D', fontSize: 12, fontWeight: '700' },
    main: { padding: 24 }, eyebrow: { color: '#E26151', fontSize: 11, fontWeight: '700', letterSpacing: 1.1 }, title: { color: '#112A2A', fontSize: 29, fontWeight: '700', letterSpacing: -0.8, marginTop: 6 }, wanted: { color: '#4B796A', fontSize: 15, fontWeight: '600', marginTop: 6 }, description: { color: '#5F6F69', fontSize: 15, lineHeight: 22, marginTop: 18 }, openMessage: { alignItems: 'center', backgroundColor: '#E4F6EA', borderRadius: 13, flexDirection: 'row', marginTop: 18, padding: 14 }, openMessageIcon: { color: '#39745F', fontSize: 22, fontWeight: '700', marginRight: 10 }, openMessageText: { color: '#315B4B', flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 19 },
    infoCard: { alignItems: 'center', backgroundColor: '#F0F7F2', borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', marginTop: 22, padding: 15 }, infoLabel: { color: '#788881', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 }, infoValue: { color: '#263F36', fontSize: 13, fontWeight: '700', marginTop: 5 }, dot: { backgroundColor: '#C8D7CE', borderRadius: 3, height: 5, width: 5 },
    questions: { marginTop: 29 }, questionsTitle: { color: '#112A2A', fontSize: 20, fontWeight: '700', marginBottom: 12 }, emptyQuestions: { color: '#71807A', fontSize: 14 }, questionCard: { backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 13, borderWidth: 1, marginBottom: 10, padding: 14 }, questionAuthor: { color: '#112A2A', fontSize: 13, fontWeight: '700' }, questionText: { color: '#4C5E57', fontSize: 14, lineHeight: 20, marginTop: 5 }, reply: { borderLeftColor: '#FF9A8D', borderLeftWidth: 3, marginTop: 12, paddingLeft: 10 }, replyLabel: { color: '#D65343', fontSize: 10, fontWeight: '700', letterSpacing: 0.7 },
  });
