import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDealImage } from '../utils/dealImage';
import { colors, fontSize, radius } from '../constants/theme';

// deal card used on the partner dashboard and manage deals screens
export default function PartnerDealCard({ deal, onPress, highlight, children }) {
  const lowStock = deal.bagsLeft <= 3;

  return (
    <TouchableOpacity
      style={[styles.card, highlight && styles.highlight]}
      onPress={onPress}
      activeOpacity={onPress ? 0.85 : 1}
    >
      <View style={styles.row}>
        <Image source={getDealImage(deal)} style={styles.image} />

        <View style={styles.info}>
          <Text style={styles.title}>{deal.title}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${deal.price.toFixed(2)}</Text>
            <Text style={styles.oldPrice}>${deal.originalPrice.toFixed(2)}</Text>
          </View>
          <Text style={styles.muted}>Today · {deal.pickupTime}</Text>
        </View>

        {onPress && <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />}
      </View>

      <View style={styles.footer}>
        <View style={[styles.badge, lowStock && styles.badgeLow]}>
          <Text style={[styles.badgeText, lowStock && styles.badgeTextLow]}>
            {deal.bagsLeft} {deal.bagsLeft === 1 ? 'bag' : 'bags'} left
          </Text>
        </View>
        <Text style={styles.muted}>{deal.sold} sold</Text>
      </View>

      {children}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 14,
  },
  highlight: {
    borderColor: '#A9D8B8',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginVertical: 4,
  },
  price: {
    fontSize: fontSize.body + 1,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  oldPrice: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  badgeLow: {
    backgroundColor: colors.accentLight,
  },
  badgeText: {
    fontSize: fontSize.small,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  badgeTextLow: {
    color: colors.accent,
  },
});
