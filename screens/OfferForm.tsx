import React, { useLayoutEffect } from 'react';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from './DescriptionScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'OfferParamItem'>;
const FALLBACK_IMAGE = require('../assets/tecnologia.png');

const OfferForm: React.FC<Props> = ({ navigation, route }) => {
  const post = route.params.post;
  useLayoutEffect(() => { navigation.setOptions({ headerShown: false }); }, [navigation]);

  return <SafeAreaView style={styles.container}>
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Volver"><Feather name="arrow-left" size={21} color="#112A2A" /></TouchableOpacity>
      <View style={styles.headerButton}><Feather name="heart" size={24} color="#112A2A" /></View>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <View style={styles.imageWrap}><Image source={post.images || FALLBACK_IMAGE} style={styles.image} /><View style={styles.imageCount}><Text style={styles.imageCountText}>1 / 4</Text></View></View>
      <View style={styles.body}>
        <View style={styles.meta}><Text style={styles.badge}>Intercambio</Text><Text style={styles.location}>⌖ {post.placeToChange || 'Bolivia'}</Text></View>
        <Text style={styles.title}>{post.offer || 'Artículo sin título'}</Text>
        <Text style={styles.description}>{post.description || 'Sin descripción disponible.'}</Text>
        <View style={styles.wantCard}><View style={styles.wantIcon}><Text style={styles.wantIconText}>↔</Text></View><View style={styles.wantCopy}><Text style={styles.wantLabel}>LE INTERESA RECIBIR</Text><Text style={styles.wantTitle}>{post.search || 'Otros artículos para intercambiar'}</Text></View></View>
        <View style={styles.owner}><View style={styles.avatar}><Text style={styles.avatarText}>{(post.user?.userName || 'V').slice(0, 1).toUpperCase()}</Text></View><View style={styles.ownerCopy}><Text style={styles.ownerName}>{post.user?.userName || 'Vendedor'}</Text><Text style={styles.ownerMeta}>Miembro de Swappme</Text></View><Text style={styles.profileLink}>Ver perfil</Text></View>
        <View style={styles.questionsHeader}><Text style={styles.questionsTitle}>Preguntas</Text><Text style={styles.profileLink}>Ver todas</Text></View>
      </View>
    </ScrollView>
    <View style={styles.footer}><TouchableOpacity style={styles.proposeButton} onPress={() => navigation.navigate('MakeOffer', { post })}><Text style={styles.proposeText}>Proponer intercambio</Text></TouchableOpacity><TouchableOpacity style={styles.shareButton}><Feather name="share-2" size={22} color="#112A2A" /></TouchableOpacity></View>
  </SafeAreaView>;
};
export default OfferForm;

const styles = StyleSheet.create({
  container:{backgroundColor:'#FFFEFA',flex:1},header:{alignItems:'center',flexDirection:'row',height:58,justifyContent:'space-between',paddingHorizontal:16},headerButton:{alignItems:'center',height:44,justifyContent:'center',width:44},content:{paddingBottom:94},imageWrap:{height:298,position:'relative'},image:{height:'100%',width:'100%'},imageCount:{backgroundColor:'#FFFFFF',borderRadius:20,bottom:18,left:22,paddingHorizontal:13,paddingVertical:8,position:'absolute'},imageCountText:{color:'#112A2A',fontSize:14,fontWeight:'600'},body:{padding:24},meta:{alignItems:'center',flexDirection:'row',justifyContent:'space-between'},badge:{backgroundColor:'#C9F3DF',borderRadius:11,color:'#173B31',fontSize:12,fontWeight:'700',letterSpacing:.5,overflow:'hidden',paddingHorizontal:11,paddingVertical:7},location:{color:'#71807A',fontSize:13},title:{color:'#112A2A',fontFamily:'serif',fontSize:36,fontWeight:'700',letterSpacing:-1.4,lineHeight:41,marginTop:17},description:{color:'#607069',fontSize:16,lineHeight:24,marginTop:16},wantCard:{alignItems:'center',backgroundColor:'#EAF8F1',borderRadius:20,flexDirection:'row',marginTop:25,padding:20},wantIcon:{alignItems:'center',backgroundColor:'#FF705E',borderRadius:15,height:56,justifyContent:'center',width:56},wantIconText:{color:'#FFFFFF',fontSize:24,fontWeight:'700'},wantCopy:{flex:1,marginLeft:17},wantLabel:{color:'#65746D',fontSize:11,letterSpacing:1},wantTitle:{color:'#112A2A',fontSize:17,fontWeight:'700',lineHeight:25,marginTop:7},owner:{alignItems:'center',borderBottomColor:'#D8E1DB',borderBottomWidth:1,borderTopColor:'#D8E1DB',borderTopWidth:1,flexDirection:'row',marginTop:30,paddingVertical:20},avatar:{alignItems:'center',backgroundColor:'#F4C9A4',borderRadius:28,height:55,justifyContent:'center',width:55},avatarText:{color:'#233F36',fontSize:20,fontWeight:'700'},ownerCopy:{flex:1,marginLeft:15},ownerName:{color:'#112A2A',fontSize:17,fontWeight:'700'},ownerMeta:{color:'#71807A',fontSize:13,marginTop:6},profileLink:{color:'#E15444',fontSize:14,fontWeight:'700'},questionsHeader:{alignItems:'center',flexDirection:'row',justifyContent:'space-between',marginTop:28},questionsTitle:{color:'#112A2A',fontSize:24,fontWeight:'700'},footer:{alignItems:'center',backgroundColor:'#FFFEFA',borderTopColor:'#D8E1DB',borderTopWidth:1,flexDirection:'row',gap:16,padding:16},proposeButton:{alignItems:'center',backgroundColor:'#FF705E',borderRadius:20,flex:1,height:60,justifyContent:'center'},proposeText:{color:'#FFFFFF',fontSize:20,fontWeight:'700'},shareButton:{alignItems:'center',backgroundColor:'#FFFFFF',borderColor:'#D8E1DB',borderRadius:20,borderWidth:1,height:60,justifyContent:'center',width:64},
});
