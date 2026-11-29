import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { getDealImage } from '../../utils/dealImage';
import { colors, fontSize, radius, layout } from '../../constants/theme';

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MEALS_PER_BAG = 2;
const CHART_HEIGHT = 140;

// Monday at midnight of the week we are looking at
function getWeekStart(weekOffset) {
  const date = new Date();
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day + weekOffset * 7);
  date.setHours(0, 0, 0, 0);
  return date;
}

export default function ReportsScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    const ordersQuery = query(collection(db, 'orders'), where('partnerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((item) => item.data()));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  const weekStart = getWeekStart(weekOffset);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const lastDay = new Date(weekEnd);
  lastDay.setDate(weekEnd.getDate() - 1);
  const weekText =
    months[weekStart.getMonth()] + ' ' + weekStart.getDate() + '–' +
    months[lastDay.getMonth()] + ' ' + lastDay.getDate() + ', ' + lastDay.getFullYear();

  // orders made during this week
  const weekOrders = orders.filter((order) => {
    if (!order.createdAt) return false;
    const date = order.createdAt.toDate();
    return date >= weekStart && date < weekEnd;
  });

  // bags sold on each day, Monday to Sunday
  const bagsPerDay = [0, 0, 0, 0, 0, 0, 0];
  let revenue = 0;
  const dealTotals = {};

  weekOrders.forEach((order) => {
    const day = (order.createdAt.toDate().getDay() + 6) % 7;
    bagsPerDay[day] += order.quantity;
    revenue += order.price * order.quantity;

    if (!dealTotals[order.title]) {
      dealTotals[order.title] = { title: order.title, bags: 0, revenue: 0, order: order };
    }
    dealTotals[order.title].bags += order.quantity;
    dealTotals[order.title].revenue += order.price * order.quantity;
  });

  const totalBags = bagsPerDay.reduce((sum, count) => sum + count, 0);
  const biggestDay = Math.max(...bagsPerDay, 1);

  // the deal with the most bags sold this week
  let topDeal = null;
  Object.values(dealTotals).forEach((deal) => {
    if (!topDeal || deal.bags > topDeal.bags) {
      topDeal = deal;
    }
  });

  const todayIndex = weekOffset === 0 ? (new Date().getDay() + 6) % 7 : -1;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Sales & impact</Text>
        <Text style={styles.subtitle}>{auth.currentUser.displayName} · Small saves, real impact</Text>

        <View style={styles.weekPicker}>
          <TouchableOpacity onPress={() => setWeekOffset(weekOffset - 1)}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.weekText}>{weekText}</Text>
          <TouchableOpacity onPress={() => setWeekOffset(weekOffset + 1)} disabled={weekOffset === 0}>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={weekOffset === 0 ? colors.border : colors.text}
            />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
        ) : (
          <View>
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={styles.muted}>Bags sold this week</Text>
                  <Text style={styles.bigNumber}>{totalBags}</Text>
                </View>
                <Ionicons name="bag-handle-outline" size={32} color={colors.primary} />
              </View>

              {/* simple bar chart made from Views */}
              <View style={styles.chart}>
                {bagsPerDay.map((count, index) => (
                  <View key={dayNames[index]} style={styles.barColumn}>
                    <Text style={[styles.barValue, index === todayIndex && styles.todayText]}>{count}</Text>
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max((count / biggestDay) * CHART_HEIGHT, 4) },
                        index === todayIndex && styles.todayBar,
                      ]}
                    />
                    <Text style={[styles.dayName, index === todayIndex && styles.todayText]}>
                      {dayNames[index]}
                    </Text>
                  </View>
                ))}
              </View>

              {todayIndex >= 0 && (
                <Text style={styles.todayLine}>
                  Today · {bagsPerDay[todayIndex]} bags sold
                </Text>
              )}
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.muted}>Total revenue</Text>
                <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>${revenue.toFixed(2)}</Text>
                <Text style={styles.small}>{totalBags} bags this week</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.muted}>Meals saved</Text>
                <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>{totalBags * MEALS_PER_BAG}</Text>
                <Text style={styles.small}>Estimated: {MEALS_PER_BAG} meals per bag</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Top-selling deal</Text>
            {topDeal ? (
              <View style={styles.topCard}>
                <Image source={getDealImage(topDeal.order)} style={styles.topImage} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.topTitle}>{topDeal.title}</Text>
                  <Text style={styles.muted}>
                    {topDeal.bags} bags · ${topDeal.revenue.toFixed(2)} revenue
                  </Text>
                </View>
                <Ionicons name="ribbon-outline" size={28} color="#F08A3C" />
              </View>
            ) : (
              <Text style={styles.empty}>No sales this week yet.</Text>
            )}

            <View style={styles.banner}>
              <Ionicons name="leaf-outline" size={26} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>A neighborhood effort</Text>
                <Text style={styles.bannerText}>
                  Alongside other local partners, you're keeping good food out of the bin.
                </Text>
              </View>
            </View>
          </View>
        )}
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
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: 4,
  },
  weekPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 12,
    marginTop: 18,
  },
  weekText: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 18,
    marginTop: 16,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
  },
  small: {
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 4,
  },
  bigNumber: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.text,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barValue: {
    fontSize: fontSize.label,
    color: colors.text,
    marginBottom: 6,
  },
  bar: {
    width: '60%',
    maxWidth: 32,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: '#B9DEC5',
  },
  todayBar: {
    backgroundColor: colors.primary,
  },
  dayName: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 8,
  },
  todayText: {
    color: colors.primary,
  },
  todayLine: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primaryDark,
    marginTop: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: fontSize.heading,
    color: colors.text,
    marginTop: 22,
    marginBottom: 12,
  },
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 14,
  },
  topImage: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
  },
  topTitle: {
    fontSize: fontSize.body + 1,
    color: colors.text,
    marginBottom: 4,
  },
  empty: {
    color: colors.textMuted,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 18,
  },
  bannerTitle: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  bannerText: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
});
