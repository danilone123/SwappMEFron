import React, { useCallback } from 'react';
import {
  Share,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { PostType } from './Post';

type Props = {
  item: PostType;
  style?: React.ComponentProps<typeof TouchableOpacity>['style'];
  iconSize?: number;
  iconColor?: string;
};

const ShareButton = ({ item, style, iconSize = 25, iconColor = 'gray' }: Props) => {
  const onShare = useCallback(async () => {
    try {
      const parts: string[] = ['¡Mira este artículo en Swapp!'];

      if (item.offer) parts.push(`Intercambio: ${item.offer}`);
      if (item.search) parts.push(`Busco: ${item.search}`);
      if (item.description) parts.push(item.description);

      parts.push(
        'Descarga la aplicación aquí https://play.google.com/store/apps/details?id=com.webin.swapp'
      );

      await Share.share({
        title: 'Swapp',
        message: parts.join('\n'),
      });
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Something went wrong'
      );
    }
  }, [item]);

  return (
    <TouchableOpacity onPress={onShare} activeOpacity={0.7} style={style} accessibilityRole="button" accessibilityLabel="Compartir artículo">
      <Feather name="share-2" size={iconSize} color={iconColor} style={styles.icon} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  icon: {
    padding: 5,
  },
});

export default ShareButton;
