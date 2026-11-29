import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import { getDealImage } from '../../utils/dealImage';
import { colors, fontSize, radius, layout } from '../../constants/theme';

export default function PickupVerificationScreen({ navigation, route }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (orderDoc) => {
      if (orderDoc.exists()) {
        setOrder(orderDoc.data());
      }
    });
    return unsubscribe;
  }, [orderId]);

  const markPickedUp = async () => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'Picked up',
        pickedUpAt: serverTimestamp(),
      });
    } catch (error) {
      Alert.alert('Error', 'Could not update the order. Please try again.');
    }
  };

  const backToOrders = () => {
    navigation.navigate('PartnerMain', { screen: 'Orders' });
  };

  if (!order) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const firstName = order.customerName.split(' ')[0];
  const done = order.status === 'Picked up';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={backToOrders}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pickup verification</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.tickCircle}>
          <Ionicons name="checkmark" size={48} color={colors.primary} />
        </View>

        <Text style={styles.title}>{done ? 'Bag collected' : 'Order verified'}</Text>
        <Text style={styles.subtitle}>
          {done
            ? 'Thanks for helping fight food waste!'
            : 'The pickup code matches.\n' + firstName + '’s bag is ready for a happy handoff.'}
        </Text>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.customer}>{order.customerName}</Text>
              <Text style={styles.muted}>{order.code}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{done ? 'Picked up' : 'Code verified'}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <Image source={getDealImage(order)} style={styles.thumbnail} />
            <View style={{ flex: 1 }}>
              <Text style={styles.item}>
                {order.quantity} × {order.title}
              </Text>
              <Text style={styles.paid}>Paid ${order.price.toFixed(2)}</Text>
              <Text style={styles.muted}>{order.shop}</Text>
            </View>
          </View>

          <Text style={[styles.muted, { marginTop: 14 }]}>Today · {order.pickupTime}</Text>
        </View>

        {!done && (
          <View style={styles.warning}>
            <Ionicons name="bag-handle-outline" size={26} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.warningTitle}>Not picked up yet</Text>
              <Text style={styles.warningText}>
                Hand over the bag, then confirm collection below. Verification alone doesn't complete the order.
              </Text>
            </View>
          </View>
        )}

        {!done && (
          <PrimaryButton title="Mark as picked up" icon="checkmark" onPress={markPickedUp} style={styles.button} />
        )}
        <SecondaryButton
          title="Back to orders"
          textColor={colors.primaryDark}
          onPress={backToOrders}
          style={styles.button}
        />
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    alignItems: 'center',
  },
  tickCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.text,
    marginTop: 18,
  },
  subtitle: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 24,
  },
  card: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 24,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customer: {
    fontSize: fontSize.heading,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 2,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: fontSize.small,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
  },
  item: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  paid: {
    fontSize: fontSize.label,
    color: colors.primaryDark,
    marginTop: 2,
  },
  warning: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.accentLight,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 18,
  },
  warningTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.text,
  },
  warningText: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  button: {
    width: '100%',
    marginTop: 14,
  },
});
