import React, { memo, useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  ListRenderItem,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors } from '../styles';

// type GalleryItem = {
//   uri: string;
// };
// type GalleryItem = MediaLibrary.Asset;

export type GalleryItem = {
  id: string;
  uri: string;
};

type TouchableImageProps = {
  item: GalleryItem;
  callback?: (item: GalleryItem) => void;
  keepSelectable?: boolean;
  onSelectItem?: (item: GalleryItem) => void;
  onUnselectItem?: (item: GalleryItem) => void;
  isSelected?: boolean;
};

type ImageGalleryProps = {
  data: GalleryItem[];
  callback?: (item: GalleryItem) => void;
  singleSelect?: boolean;
  onSelectItem?: (item: GalleryItem) => void;
  onUnselectItem?: (item: GalleryItem) => void;
  selectedId?: string | null;
};

const TouchableImage = memo(
  ({
    item,
    callback,
    keepSelectable = true,
    onSelectItem,
    onUnselectItem,
    isSelected = false,
  }: TouchableImageProps) => {
    const [selected, setSelected] = useState(false);

    const handlePress = useCallback(() => {
      callback?.(item);

      if (selected) {
        onUnselectItem?.(item);
      } else {
        onSelectItem?.(item);
      }

      if (keepSelectable) {
        setSelected(prev => !prev);
      }
    }, [
      callback,
      item,
      keepSelectable,
      onSelectItem,
      onUnselectItem,
      selected,
    ]);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={[
          styles.imageContainer,
          isSelected && styles.activeImage,
          keepSelectable &&
            (selected ? styles.selected : styles.unselected),
        ]}
      >
         <Image
          source={{ uri: item.uri }}
          style={styles.image}
          resizeMode="cover"
        />
        {isSelected && (
          <View style={styles.checkmark}>
            <Feather name="check" size={13} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
    );
  }
);

const ImageGallery = ({
  data,
  callback,
  singleSelect = false,
  onSelectItem,
  onUnselectItem,
  selectedId,
}: ImageGalleryProps) => {
  const renderItem: ListRenderItem<GalleryItem> = ({ item }) => (
    <TouchableImage
      item={item}
      callback={callback}
      keepSelectable={!singleSelect}
      onSelectItem={onSelectItem}
      onUnselectItem={onUnselectItem}
      isSelected={item.id === selectedId}
    />
  );

  return (
    <View style={styles.list}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={4}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  list: { flex: 1 },
  imageContainer: { width: '25%', aspectRatio: 1, padding: 4 },

  image: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.GRAY,
    borderRadius: 10,
  },
  activeImage: { borderColor: '#FF705E', borderRadius: 13, borderWidth: 2 },
  checkmark: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 11, height: 22, justifyContent: 'center', position: 'absolute', right: 8, top: 8, width: 22 },

  selected: {
    borderWidth: 3,
    padding: 3,
    borderColor: colors.RED,
  },

  unselected: {
    padding: 0,
  },
});

export default ImageGallery;
