import React, { FC } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ItemStatus } from '../utils/constants';
import { ItemsOffered } from '../services/CreateUserService';

type ItemStatusType = typeof ItemStatus[keyof typeof ItemStatus];
type Props = { post: ItemsOffered; updateStatus: (post: ItemsOffered, status: ItemStatusType) => void; contactFunction: (post: ItemsOffered) => void };
const EMPTY_IMAGE = 'https://www.generationsforpeace.org/wp-content/uploads/2018/03/empty.jpg';
const imageFor = (images?: Record<string, string>) => images?.[Object.keys(images)[0]] || EMPTY_IMAGE;

const statusInfo = (status: string) => {
  if (status === ItemStatus.PENDING) return { label: 'Pendiente', style: styles.pendingBadge };
  if (status === ItemStatus.ACCEPTED) return { label: 'Aceptado', style: styles.acceptedBadge };
  if (status === ItemStatus.COMPLETED) return { label: 'Finalizado', style: styles.completedBadge };
  if (status === ItemStatus.REJECTED) return { label: 'Rechazado', style: styles.rejectedBadge };
  return { label: 'Cancelado', style: styles.cancelledBadge };
};

const OfferingOutItem: FC<Props> = ({ post, updateStatus, contactFunction }) => {
  const status = post.status;
  const disabled = status === ItemStatus.COMPLETED || status === ItemStatus.REJECTED || status === ItemStatus.CANCELLED;
  const targetItem = post.firstItem.item;
  const offeredItem = post.options.items[0];
  const displayStatus = statusInfo(status);

  return (
    <View style={[styles.card, disabled && styles.disabledCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(post.firstItem.user?.userName || 'A').slice(0, 1).toUpperCase()}</Text></View>
        <View style={styles.person}><Text style={[styles.personName, disabled && styles.disabledText]}>{post.firstItem.user?.userName || 'Anónimo'}</Text><Text style={[styles.personCopy, disabled && styles.disabledText]}>recibió tu oferta</Text></View>
        <View style={[styles.badge, displayStatus.style]}><Text style={styles.badgeText}>{displayStatus.label}</Text></View>
      </View>
      <View style={styles.trade}>
        <TradeItem image={imageFor(offeredItem?.images)} label="Ofreciste" title={offeredItem?.title || 'Tu artículo'} disabled={disabled} />
        <View style={styles.exchangeIcon}><Feather name="repeat" size={15} color={disabled ? '#99A19D' : '#FF705E'} /></View>
        <TradeItem image={imageFor(targetItem?.images)} label="Su artículo" title={targetItem?.title || 'Artículo solicitado'} disabled={disabled} />
      </View>
      {post.offerComment ? <Text style={[styles.comment, disabled && styles.disabledText]}>“{post.offerComment}”</Text> : null}
      {status === ItemStatus.PENDING ? <View style={styles.actions}><TouchableOpacity style={styles.cancelButton} onPress={() => updateStatus(post, ItemStatus.CANCELLED)}><Text style={styles.cancelText}>Cancelar</Text></TouchableOpacity></View> : null}
      {status === ItemStatus.ACCEPTED ? <View style={styles.actions}><TouchableOpacity style={styles.contactButton} onPress={() => contactFunction(post)}><Text style={styles.contactText}>Contactar</Text></TouchableOpacity><TouchableOpacity style={styles.cancelButton} onPress={() => updateStatus(post, ItemStatus.CANCELLED)}><Text style={styles.cancelText}>Cancelar</Text></TouchableOpacity></View> : null}
    </View>
  );
};

const TradeItem = ({ image, label, title, disabled }: { image: string; label: string; title: string; disabled: boolean }) => <View style={styles.tradeItem}><Image source={{ uri: image }} style={[styles.itemImage, disabled && styles.disabledImage]} /><View style={styles.itemCopy}><Text style={[styles.itemLabel, disabled && styles.disabledText]}>{label}</Text><Text style={[styles.itemTitle, disabled && styles.disabledText]}>{title}</Text></View></View>;

export default OfferingOutItem;

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 16, borderWidth: 1, marginBottom: 13, padding: 14 }, disabledCard: { backgroundColor: '#EEF0EE', borderColor: '#E0E3E0' },
  cardHeader: { alignItems: 'center', flexDirection: 'row' }, avatar: { alignItems: 'center', backgroundColor: '#D9E8F3', borderRadius: 17, height: 34, justifyContent: 'center', width: 34 }, avatarText: { color: '#355468', fontSize: 14, fontWeight: '700' }, person: { flex: 1, marginLeft: 9 }, personName: { color: '#112A2A', fontSize: 14, fontWeight: '700' }, personCopy: { color: '#74827C', fontSize: 12, marginTop: 1 },
  badge: { borderRadius: 7, paddingHorizontal: 7, paddingVertical: 4 }, pendingBadge: { backgroundColor: '#FFF0CB' }, acceptedBadge: { backgroundColor: '#DFF7E9' }, completedBadge: { backgroundColor: '#D9DEDC' }, rejectedBadge: { backgroundColor: '#F9DFDA' }, cancelledBadge: { backgroundColor: '#ECEEEB' }, badgeText: { color: '#43534C', fontSize: 10, fontWeight: '700' },
  trade: { alignItems: 'center', flexDirection: 'row', marginVertical: 14 }, tradeItem: { alignItems: 'center', flex: 1, flexDirection: 'row' }, exchangeIcon: { alignItems: 'center', justifyContent: 'center', width: 38 }, itemImage: { borderRadius: 9, height: 58, width: 58 }, disabledImage: { opacity: 0.45 }, itemCopy: { flex: 1, flexShrink: 1, marginLeft: 7 }, itemLabel: { color: '#76857F', fontSize: 10 }, itemTitle: { color: '#263F36', flexShrink: 1, fontSize: 12, fontWeight: '700', lineHeight: 17, marginTop: 2 }, comment: { backgroundColor: '#F6F7F4', borderRadius: 8, color: '#53645D', fontSize: 13, lineHeight: 19, padding: 10 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 }, contactButton: { alignItems: 'center', backgroundColor: '#112A2A', borderRadius: 9, flex: 1, minHeight: 38, justifyContent: 'center' }, contactText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' }, cancelButton: { alignItems: 'center', backgroundColor: '#F1F3EF', borderRadius: 9, flex: 1, minHeight: 38, justifyContent: 'center' }, cancelText: { color: '#53645D', fontSize: 13, fontWeight: '700' }, disabledText: { color: '#7E8782' },
});
