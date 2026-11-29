import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import StatusBadge from '../../components/StatusBadge';
import { colors, fontSize, radius, layout } from '../../constants/theme';

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTime(timestamp) {
  const date = timestamp.toDate();
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return hours + ':' + minutes + ' ' + ampm;
}

export default function IncomingOrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ordersQuery = query(collection(db, 'orders'), where('partnerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  const reserved = orders.filter((order) => order.status === 'Reserved').length;
  const ready = orders.filter((order) => order.status === 'Ready').length;
  const pickedUp = orders.filter((order) => order.status === 'Picked up').length;

  const today = new Date();
  const dateText = days[today.getDay()] + ', ' + months[today.getMonth()] + ' ' + today.getDate();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Incoming orders</Text>
            <Text style={styles.subtitle}>Today's pickups · {dateText}</Text>
          </View>
          <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('ScanCode')}>
            <Ionicons name="scan-outline" size={26} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.counts}>
          <View style={styles.countItem}>
            <Text style={styles.countNumber}>{reserved}</Text>
            <Text style={styles.countLabel}>Reserved</Text>
          </View>
          <View style={styles.countItem}>
            <Text style={styles.countNumber}>{ready}</Text>
            <Text style={styles.countLabel}>Ready</Text>
          </View>
          <View style={styles.countItem}>
            <Text style={styles.countNumber}>{pickedUp}</Text>
            <Text style={styles.countLabel}>Picked up</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent orders</Text>

        {loading && <ActivityIndicator size="large" color={colors.primary} />}

        {!loading && orders.length === 0 && (
          <Text style={styles.empty}>No orders yet. They will show up here as soon as customers reserve.</Text>
        )}

        {orders.map((order) => (
          <TouchableOpacity
            key={order.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('OrderDetails', { orderId: order.id })}
          >
            <View style={styles.cardTop}>
              <Text style={styles.customer}>{order.customerName}</Text>
              <StatusBadge status={order.status} />
            </View>
            <Text style={styles.item}>
              {order.quantity} × {order.title}
            </Text>
            <Text style={styles.muted}>
              {order.code} · Paid ${order.price.toFixed(2)}
            </Text>

            <View style={styles.cardBottom}>
              <View style={styles.timeRow}>
                <Ionicons
                  name={order.status === 'Picked up' ? 'checkmark-circle-outline' : 'time-outline'}
                  size={20}
                  color={colors.textMuted}
                />
                <Text style={styles.muted}>
                  {order.status === 'Picked up' && order.pickedUpAt
                    ? 'Collected at ' + formatTime(order.pickedUpAt)
                    : order.pickupTime}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.primary} />
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.tip}>
          <Ionicons name="scan-outline" size={26} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>A smooth handoff</Text>
            <Text style={styles.tipText}>
              Scan their pickup code, then mark the bag as picked up once you hand it over.
            </Text>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanButton: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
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
  counts: {
    flexDirection: 'row',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    paddingVertical: 16,
    marginTop: 20,
  },
  countItem: {
    flex: 1,
    alignItems: 'center',
  },
  countNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  countLabel: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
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
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customer: {
    fontSize: fontSize.heading,
    fontWeight: '600',
    color: colors.text,
  },
  item: {
    fontSize: fontSize.body,
    color: colors.text,
    marginTop: 8,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 4,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 4,
  },
  tipTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.text,
  },
  tipText: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
});
