import React, { FC, useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ItemStatus } from '../utils/constants';
import { ItemsOffered } from '../services/CreateUserService';

export type OfferStatus = typeof ItemStatus[keyof typeof ItemStatus];

type Props = {
  post: ItemsOffered;
  modalFunction: (message: string, onConfirm: () => void) => void;
  updateStatus: (post: ItemsOffered, status: OfferStatus) => void;
  contactFunction: (post: ItemsOffered) => void;
  openRatingFunction: (post: ItemsOffered) => void;
};

const EMPTY_IMAGE = 'https://www.generationsforpeace.org/wp-content/uploads/2018/03/empty.jpg';

const statusPresentation = (status: string) => {
  switch (status) {
    case ItemStatus.PENDING:
      return { label: 'Pendiente', style: styles.pendingBadge };
    case ItemStatus.ACCEPTED:
      return { label: 'Aceptado', style: styles.acceptedBadge };
    case ItemStatus.COMPLETED:
      return { label: 'Finalizado', style: styles.completedBadge };
    case ItemStatus.CANCELLED:
      return { label: 'Cancelado', style: styles.cancelledBadge };
    default:
      return { label: status || 'Pendiente', style: styles.pendingBadge };
  }
};

const firstImage = (images?: Record<string, string>) => {
  if (!images) return EMPTY_IMAGE;
  return images[Object.keys(images)[0]] || EMPTY_IMAGE;
};

const OfferingInItem: FC<Props> = ({ post, modalFunction, updateStatus, contactFunction, openRatingFunction }) => {
  const status = post.status;
  const isCompleted = status === ItemStatus.COMPLETED;
  const offeredItemImage = useMemo(() => firstImage(post.firstItem?.item?.images), [post]);
  const offeredItemTitle = post.firstItem?.item?.title || 'Tu artículo';
  const incomingItem = post.options.items[0];
  const incomingItemImage = firstImage(incomingItem?.images);
  const incomingItemTitle = incomingItem?.title || 'Artículo ofrecido';
  const displayStatus = statusPresentation(status);

  if (status === ItemStatus.REJECTED) return null;

  const renderActions = () => {
    if (status === ItemStatus.PENDING) {
      return <View style={styles.actions}><TouchableOpacity style={styles.rejectButton} onPress={() => modalFunction('¿Deseas rechazar la oferta?', () => updateStatus(post, ItemStatus.REJECTED))}><Text style={styles.rejectText}>Rechazar</Text></TouchableOpacity><TouchableOpacity style={styles.acceptButton} onPress={() => modalFunction('¿Deseas aceptar la oferta?', () => updateStatus(post, ItemStatus.ACCEPTED))}><Text style={styles.acceptText}>Aceptar</Text></TouchableOpacity></View>;
    }
    if (status === ItemStatus.ACCEPTED) {
      return <View style={styles.actions}><TouchableOpacity style={styles.secondaryButton} onPress={() => contactFunction(post)}><Text style={styles.secondaryText}>Contactar</Text></TouchableOpacity><TouchableOpacity style={styles.acceptButton} onPress={() => openRatingFunction(post)}><Text style={styles.acceptText}>Terminar</Text></TouchableOpacity></View>;
    }
    return null;
  };

  return <View style={[styles.card, isCompleted && styles.completedCard]}>
    <View style={styles.cardHeader}>
      <View style={styles.avatar}><Text style={styles.avatarText}>{(post.options.user?.userName || 'A').slice(0, 1).toUpperCase()}</Text></View>
      <View style={styles.person}><Text style={[styles.personName, isCompleted && styles.disabledText]}>{post.options.user?.userName || 'Anónimo'}</Text><Text style={[styles.personCopy, isCompleted && styles.disabledText]}>te hizo una oferta</Text></View>
      <View style={[styles.badge, displayStatus.style]}><Text style={styles.badgeText}>{displayStatus.label}</Text></View>
    </View>
    <View style={styles.trade}>
      <TradeItem image={offeredItemImage} label="Tu artículo" title={offeredItemTitle} disabled={isCompleted} />
      <View style={styles.exchangeIcon}>
        <Feather name="repeat" size={15} color={isCompleted ? '#99A19D' : '#FF705E'} />
      </View>
      <TradeItem image={incomingItemImage} label="Ofrece" title={incomingItemTitle} disabled={isCompleted} />
    </View>
    {post.offerComment ? <Text style={[styles.comment, isCompleted && styles.disabledText]}>“{post.offerComment}”</Text> : null}
    {renderActions()}
  </View>;
};

const TradeItem = ({
  image,
  label,
  title,
  disabled,
}: {
  image: string;
  label: string;
  title: string;
  disabled: boolean;
}) => (
  <View style={styles.tradeItem}>
    <Image source={{ uri: image }} style={[styles.itemImage, disabled && styles.completedImage]} />
    <View style={styles.itemCopy}>
      <Text style={[styles.itemLabel, disabled && styles.disabledText]}>{label}</Text>
      <Text style={[styles.itemTitle, disabled && styles.disabledText]}>{title}</Text>
    </View>
  </View>
);

export default OfferingInItem;

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 16, borderWidth: 1, marginBottom: 13, padding: 14 },
  completedCard: { backgroundColor: '#EEF0EE', borderColor: '#E0E3E0' },
  cardHeader: { alignItems: 'center', flexDirection: 'row' }, avatar: { alignItems: 'center', backgroundColor: '#F0C8A5', borderRadius: 17, height: 34, justifyContent: 'center', width: 34 }, avatarText: { color: '#563D29', fontSize: 14, fontWeight: '700' },
  person: { flex: 1, marginLeft: 9 }, personName: { color: '#112A2A', fontSize: 14, fontWeight: '700' }, personCopy: { color: '#74827C', fontSize: 12, marginTop: 1 }, badge: { borderRadius: 7, paddingHorizontal: 7, paddingVertical: 4 }, pendingBadge: { backgroundColor: '#FFF0CB' }, acceptedBadge: { backgroundColor: '#DFF7E9' }, completedBadge: { backgroundColor: '#D9DEDC' }, cancelledBadge: { backgroundColor: '#ECEEEB' }, badgeText: { color: '#43534C', fontSize: 10, fontWeight: '700' },
  trade: { alignItems: 'center', flexDirection: 'row', marginVertical: 14 }, tradeItem: { alignItems: 'center', flex: 1, flexDirection: 'row' }, exchangeIcon: { alignItems: 'center', justifyContent: 'center', width: 38 }, itemImage: { borderRadius: 9, height: 68, width: 68 }, completedImage: { opacity: 0.45 }, itemCopy: { flex: 1, flexShrink: 1, marginLeft: 7 }, itemLabel: { color: '#76857F', fontSize: 10 }, itemTitle: { color: '#263F36', flexShrink: 1, fontSize: 12, fontWeight: '700', lineHeight: 17, marginTop: 2 }, comment: { backgroundColor: '#F6F7F4', borderRadius: 8, color: '#53645D', fontSize: 13, lineHeight: 19, padding: 20 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 }, acceptButton: { alignItems: 'center', backgroundColor: '#112A2A', borderRadius: 9, flex: 1, minHeight: 38, justifyContent: 'center' }, acceptText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' }, rejectButton: { alignItems: 'center', backgroundColor: '#F1F3EF', borderRadius: 9, flex: 1, minHeight: 38, justifyContent: 'center' }, rejectText: { color: '#53645D', fontSize: 13, fontWeight: '700' }, secondaryButton: { alignItems: 'center', backgroundColor: '#F1F3EF', borderRadius: 9, flex: 1, minHeight: 38, justifyContent: 'center' }, secondaryText: { color: '#263F36', fontSize: 13, fontWeight: '700' },
  disabledText: { color: '#7E8782' },
});
