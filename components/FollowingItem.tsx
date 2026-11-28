import React, { FC, memo, useCallback } from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  StyleSheet
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PostItem } from '../screens/HomeScreen';
import { RootStackParamList } from '../screens/MyPosts';

type Props = {
  post: PostItem;
  isOffertable: boolean;
  navigation: NativeStackNavigationProp<RootStackParamList>;
  callback: () => void;
};

const FollowingItem: FC<Props> = ({
  post,
  isOffertable,
  navigation,
  callback,
}) => {

  const handlePress = useCallback(() => {
    navigation.navigate('SinglePost', {
      post,
      isOffertable,
      hideActions: true,
    });
  }, [navigation, post, isOffertable]);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.touchableContainer}
        onPress={handlePress}
        accessibilityRole="button">
        <Image
          style={styles.image}
          resizeMode="cover"
          source={post.images || require('../assets/tecnologia.png')}
        />
        <View style={styles.bodyContainer}>
          <Text style={styles.label}>PUBLICACIÓN DE {post.user.userName}</Text>
          <Text style={styles.title} numberOfLines={2}>{post.offer || 'Artículo sin título'}</Text>
          <Text style={styles.description} numberOfLines={2}>{post.description || 'Sin descripción disponible.'}</Text>
        </View>
      </TouchableOpacity>

      {isOffertable && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.buttonOffer} onPress={callback} accessibilityRole="button">
            <Text style={styles.buttonText}>Ofertar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default memo(FollowingItem);

const styles = StyleSheet.create({
    card: { backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 18, borderWidth: 1, marginBottom: 14, overflow: 'hidden' },
    touchableContainer: { flexDirection: 'row', padding: 14 },
    image: { backgroundColor: '#EAF8F1', borderRadius: 12, height: 100, width: 100 },
    bodyContainer: { flex: 1, justifyContent: 'center', marginLeft: 14 },
    label: { color: '#71807A', fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
    title: { color: '#112A2A', fontSize: 17, fontWeight: '700', lineHeight: 22, marginTop: 6 },
    description: { color: '#71807A', fontSize: 13, lineHeight: 18, marginTop: 5 },
    buttonContainer: { alignItems: 'flex-end', borderTopColor: '#E7EEE9', borderTopWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
    buttonOffer: { backgroundColor: '#FF705E', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 9 },
    buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  });
