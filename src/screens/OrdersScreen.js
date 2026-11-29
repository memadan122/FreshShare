import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import PrimaryButton from '../components/PrimaryButton';
import { getDealImage } from '../utils/dealImage';
import { colors, fontSize, radius, layout } from '../constants/theme';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(timestamp) {
  if (!timestamp) return 'Today';
  const date = timestamp.toDate();
  return months[date.getMonth()] + ' ' + date.getDate();
}

export default function OrdersScreen({ navigation }) {
  const [tab, setTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ordersQuery = query(collection(db, 'orders'), where('customerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        // newest orders first
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  const activeOrders = orders.filter((order) => order.status !== 'Picked up');
  const pastOrders = orders.filter((order) => order.status === 'Picked up');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your orders</Text>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'active' && styles.tabActive]}
            onPress={() => setTab('active')}
          >
            <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>
              Active ({activeOrders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'past' && styles.tabActive]}
            onPress={() => setTab('past')}
          >
            <Text style={[styles.tabText, tab === 'past' && styles.tabTextActive]}>Past</Text>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />}

        {!loading && tab === 'active' && (
          <View>
            <Text style={styles.sectionLabel}>READY FOR PICKUP</Text>

            {activeOrders.length === 0 && (
              <Text style={styles.empty}>No active orders. Find a deal on the Home tab!</Text>
            )}

            {activeOrders.map((order) => (
              <View key={order.id} style={styles.card}>
                <View style={styles.orderRow}>
                  <Image source={getDealImage(order)} style={styles.thumbnail} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shop}>{order.shop}</Text>
                    <Text style={styles.muted}>
                      {order.quantity} × {order.title}
                    </Text>
                    <Text style={styles.small}>
                      {order.code} · Paid ${order.price.toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View style={styles.pickupRow}>
                  <View>
                    <Text style={styles.small}>PICK UP TODAY</Text>
                    <Text style={styles.time}>{order.pickupTime}</Text>
                  </View>
                  <View style={[styles.badge, order.status === 'Reserved' && styles.badgeOrange]}>
                    <Text style={[styles.badgeText, order.status === 'Reserved' && styles.badgeTextOrange]}>
                      {order.status}
                    </Text>
                  </View>
                </View>

                <PrimaryButton
                  title="Show pickup code"
                  icon="qr-code-outline"
                  onPress={() => navigation.navigate('Reserved', { orderId: order.id })}
                />
              </View>
            ))}

            <View style={styles.tip}>
              <Ionicons name="bag-handle-outline" size={22} color={colors.primary} />
              <Text style={styles.tipText}>
                Bring your own bag if you can. Little habits make a big difference.
              </Text>
            </View>
          </View>
        )}

        {!loading && tab === 'past' && (
          <View>
            <Text style={styles.sectionLabel}>RECENT RESCUES</Text>

            {pastOrders.length === 0 && <Text style={styles.empty}>No past orders yet.</Text>}

            {pastOrders.map((order) => (
              <View key={order.id} style={styles.card}>
                <View style={styles.orderRow}>
                  <Image source={getDealImage(order)} style={styles.thumbnail} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shop}>{order.shop}</Text>
                    <Text style={styles.muted}>
                      {order.title} · ${order.price.toFixed(2)}
                    </Text>
                    <Text style={styles.small}>
                      {formatDate(order.createdAt)} · {order.pickupTime}
                    </Text>
                  </View>
                </View>

                <View style={styles.pastRow}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{order.status}</Text>
                  </View>
                  <Text style={styles.small}>{order.code}</Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('DealDetail', { dealId: order.dealId })}
                  >
                    <Text style={styles.link}>Buy again →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View style={styles.tip}>
              <Ionicons name="leaf-outline" size={22} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>{pastOrders.length} bags rescued and counting</Text>
                <Text style={styles.tipText}>Thanks for giving good food a second chance.</Text>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E5E9E4',
    borderRadius: radius.lg,
    padding: 5,
    marginTop: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.card,
  },
  tabText: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primaryDark,
  },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 12,
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.textMuted,
  },
  empty: {
    textAlign: 'center',
    color: colors.textMuted,
    marginVertical: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 14,
  },
  orderRow: {
    flexDirection: 'row',
    gap: 14,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
  },
  shop: {
    fontSize: fontSize.heading - 2,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 4,
  },
  small: {
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 4,
  },
  pickupRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 14,
  },
  time: {
    fontSize: fontSize.body + 1,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeOrange: {
    backgroundColor: colors.accentLight,
  },
  badgeText: {
    fontSize: fontSize.small,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  badgeTextOrange: {
    color: colors.accent,
  },
  pastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  link: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primary,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 4,
  },
  tipTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  tipText: {
    flex: 1,
    fontSize: fontSize.small + 1,
    color: colors.primaryDark,
    lineHeight: 20,
  },
});
