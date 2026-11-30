import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import PrimaryButton from '../components/PrimaryButton';
import HeartButton from '../components/HeartButton';
import { getDiscount } from '../data/deals';
import { getDealImage } from '../utils/dealImage';
import { toggleFavorite } from '../utils/favorites';
import { colors, fontSize, radius, layout } from '../constants/theme';

export default function DealDetailScreen({ navigation, route }) {
  const { dealId } = route.params;
  const [deal, setDeal] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [reserving, setReserving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const stopDeal = onSnapshot(
      doc(db, 'deals', dealId),
      (dealDoc) => {
        if (dealDoc.exists()) {
          setDeal({ id: dealDoc.id, ...dealDoc.data() });
        } else {
          setNotFound(true);
        }
      },
      () => setNotFound(true)
    );
    const stopUser = onSnapshot(doc(db, 'users', auth.currentUser.uid), (userDoc) => {
      setFavorites(userDoc.data()?.favorites || []);
    }, () => {
      // ignore errors, e.g. while logging out
    });
    return () => {
      stopDeal();
      stopUser();
    };
  }, [dealId]);

  const handleReserve = async () => {
    setReserving(true);
    const orderRef = doc(collection(db, 'orders'));
    const code = 'FS-' + Math.floor(10000 + Math.random() * 90000);

    try {
      // take one bag and create the order at the same time
      await runTransaction(db, async (transaction) => {
        const dealRef = doc(db, 'deals', dealId);
        const dealDoc = await transaction.get(dealRef);
        const current = dealDoc.data();

        if (!dealDoc.exists() || current.bagsLeft < 1 || current.status !== 'active') {
          throw new Error('sold-out');
        }

        transaction.update(dealRef, { bagsLeft: current.bagsLeft - 1, sold: current.sold + 1 });
        transaction.set(orderRef, {
          code: code,
          customerId: auth.currentUser.uid,
          customerName: auth.currentUser.displayName || 'Customer',
          partnerId: current.partnerId,
          dealId: dealId,
          shop: current.shop,
          title: current.title,
          category: current.category,
          photo: current.photo || null,
          price: current.price,
          originalPrice: current.originalPrice,
          quantity: 1,
          pickupTime: current.pickupTime,
          address: current.address,
          status: 'Reserved',
          createdAt: serverTimestamp(),
        });
      });

      navigation.navigate('Reserved', { orderId: orderRef.id });
    } catch (error) {
      if (error.message === 'sold-out') {
        Alert.alert('Sold out', 'Sorry, this deal has no bags left.');
      } else {
        Alert.alert('Could not reserve', 'Please check your connection and try again.');
      }
    }
    setReserving(false);
  };

  // the partner removed this deal
  if (notFound) {
    return (
      <View style={[styles.container, styles.center, { padding: 24 }]}>
        <Ionicons name="bag-remove-outline" size={48} color={colors.textMuted} />
        <Text style={[styles.heading, { textAlign: 'center' }]}>This deal is no longer available</Text>
        <PrimaryButton title="Go back" onPress={() => navigation.goBack()} style={{ marginTop: 20, width: '100%' }} />
      </View>
    );
  }

  if (!deal) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const liked = favorites.includes(deal.id);
  const available = deal.status === 'active' && deal.bagsLeft > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Image source={getDealImage(deal)} style={styles.image} />

          <TouchableOpacity style={[styles.circleButton, styles.backButton]} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>

          <HeartButton
            style={[styles.circleButton, styles.heartButton]}
            liked={liked}
            size={24}
            onPress={() => toggleFavorite(deal.id, liked)}
          />

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {getDiscount(deal)}% off · {deal.bagsLeft} bags left
            </Text>
          </View>
        </View>

        <Text style={styles.shop}>{deal.shop}</Text>
        <Text style={styles.title}>{deal.title}</Text>

        <View style={styles.row}>
          <Ionicons name="pricetag-outline" size={18} color="#F08A3C" />
          <Text style={styles.rating}>{deal.category}</Text>
          <Text style={styles.muted}>· {deal.sold} rescued today</Text>
        </View>

        {deal.address ? (
          <View style={[styles.row, { marginTop: 8 }]}>
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <Text style={styles.muted}>{deal.address}</Text>
          </View>
        ) : null}

        <Text style={styles.heading}>What's in the bag</Text>
        <Text style={styles.description}>{deal.description}</Text>

        <View style={styles.pickupBox}>
          <Ionicons name="time-outline" size={30} color={colors.primary} />
          <View>
            <Text style={styles.pickupLabel}>PICK UP TODAY</Text>
            <Text style={styles.pickupTime}>{deal.pickupTime}</Text>
            <Text style={styles.pickupNote}>Show your QR code at the counter.</Text>
          </View>
        </View>

        <View style={styles.allergyRow}>
          <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
          <Text style={styles.allergyText}>
            Contents change every day. Ask the shop about specific allergies.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${deal.price.toFixed(2)}</Text>
            <Text style={styles.oldPrice}>${deal.originalPrice.toFixed(2)}</Text>
          </View>
          <Text style={styles.muted}>per surprise bag</Text>
        </View>

        {reserving ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.reserveButton} />
        ) : (
          <PrimaryButton
            title={available ? 'Reserve' : 'Sold out'}
            style={[styles.reserveButton, !available && styles.disabled]}
            onPress={available ? handleReserve : null}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    backgroundColor: colors.textMuted,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 32,
  },
  image: {
    width: '100%',
    height: 260,
    borderRadius: radius.xl,
  },
  circleButton: {
    position: 'absolute',
    top: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    left: 14,
  },
  heartButton: {
    right: 14,
  },
  badge: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeText: {
    color: colors.accent,
    fontSize: fontSize.small,
    fontWeight: '600',
  },
  shop: {
    marginTop: 20,
    fontSize: 30,
    fontWeight: '700',
    color: colors.text,
  },
  title: {
    marginTop: 6,
    marginBottom: 10,
    fontSize: fontSize.heading,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rating: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
  },
  heading: {
    marginTop: 24,
    fontSize: fontSize.heading,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    marginTop: 8,
    fontSize: fontSize.body,
    lineHeight: 24,
    color: colors.textMuted,
  },
  pickupBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 20,
  },
  pickupLabel: {
    fontSize: fontSize.small,
    color: colors.primaryDark,
  },
  pickupTime: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primaryDark,
    marginVertical: 4,
  },
  pickupNote: {
    fontSize: fontSize.small + 1,
    color: colors.primaryDark,
  },
  allergyRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },
  allergyText: {
    flex: 1,
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    lineHeight: 20,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  oldPrice: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  reserveButton: {
    width: 170,
  },
});
