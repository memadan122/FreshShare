import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { getDealImage } from '../utils/dealImage';
import { toggleFavorite } from '../utils/favorites';
import { colors, fontSize, radius, layout } from '../constants/theme';

export default function FavoritesScreen({ navigation }) {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stopUser = onSnapshot(doc(db, 'users', auth.currentUser.uid), (userDoc) => {
      setFavoriteIds(userDoc.data()?.favorites || []);
    }, () => {
      // ignore errors, e.g. while logging out
    });
    const stopDeals = onSnapshot(
      collection(db, 'deals'),
      (snapshot) => {
        setDeals(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => {
      stopUser();
      stopDeals();
    };
  }, []);

  const favorites = deals.filter((deal) => favoriteIds.includes(deal.id));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your favorites</Text>

        <Text style={styles.subtitle}>
          Your go-to spots, all in one place. {favorites.length} saved{' '}
          {favorites.length === 1 ? 'deal' : 'deals'}. Tap the heart to remove one.
        </Text>

        {loading && <ActivityIndicator size="large" color={colors.primary} />}

        {favorites.map((deal) => (
          <TouchableOpacity
            key={deal.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('DealDetail', { dealId: deal.id })}
          >
            <Image source={getDealImage(deal)} style={styles.image} />

            <View style={styles.info}>
              <Text style={styles.shop}>{deal.shop}</Text>
              <Text style={styles.muted}>{deal.title}</Text>

              <View style={styles.priceRow}>
                <Text style={styles.price}>${deal.price.toFixed(2)}</Text>
                <Text style={styles.oldPrice}>${deal.originalPrice.toFixed(2)}</Text>
              </View>

              <Text style={styles.muted}>Pickup {deal.pickupTime}</Text>
              {deal.status === 'active' && deal.bagsLeft > 0 ? (
                <Text style={styles.bags}>{deal.bagsLeft} bags today</Text>
              ) : (
                <Text style={styles.soldOut}>Not available right now</Text>
              )}
            </View>

            <TouchableOpacity onPress={() => toggleFavorite(deal.id, true)}>
              <Ionicons name="heart" size={24} color={colors.primary} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {!loading && favorites.length === 0 && (
          <Text style={styles.empty}>No favorites yet. Tap the heart on a deal to save it.</Text>
        )}

        <View style={styles.banner}>
          <Ionicons name="notifications-outline" size={24} color={colors.primary} />
          <View>
            <Text style={styles.bannerTitle}>Never miss a fresh drop</Text>
            <Text style={styles.bannerText}>Turn on deal alerts in Settings.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
  },
  title: {
    marginTop: 8,
    fontSize: fontSize.title,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: 16,
    marginBottom: 20,
    fontSize: fontSize.body,
    lineHeight: 24,
    color: colors.textMuted,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 14,
  },
  image: {
    width: 100,
    height: 120,
    borderRadius: radius.md,
  },
  info: {
    flex: 1,
    marginLeft: 14,
  },
  shop: {
    fontSize: fontSize.heading - 2,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 6,
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  oldPrice: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  bags: {
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 4,
  },
  soldOut: {
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.accent,
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    color: colors.textMuted,
    marginVertical: 24,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 4,
  },
  bannerTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  bannerText: {
    fontSize: fontSize.small + 1,
    color: colors.primaryDark,
    marginTop: 2,
  },
});
