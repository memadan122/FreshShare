import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import StatusBadge from '../../components/StatusBadge';
import { getDealImage } from '../../utils/dealImage';
import { colors, fontSize, radius, layout } from '../../constants/theme';

export default function OrderDetailsScreen({ navigation, route }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (orderDoc) => {
      if (orderDoc.exists()) {
        setOrder({ id: orderDoc.id, ...orderDoc.data() });
      }
    });
    return unsubscribe;
  }, [orderId]);

  const updateStatus = async (status) => {
    const changes = { status: status };
    if (status === 'Picked up') {
      changes.pickedUpAt = serverTimestamp();
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), changes);
    } catch (error) {
      Alert.alert('Error', 'Could not update the order. Please try again.');
    }
  };

  const confirmPickedUp = () => {
    Alert.alert('Mark as picked up?', 'Only do this after the customer has collected the bag.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Picked up', onPress: () => updateStatus('Picked up') },
    ]);
  };

  if (!order) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const initials = order.customerName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.customerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customer}>{order.customerName}</Text>
            <Text style={styles.muted}>{order.code}</Text>
          </View>
          <StatusBadge status={order.status} />
        </View>

        <View style={styles.card}>
          <Image source={getDealImage(order)} style={styles.image} />
          <Text style={styles.muted}>{order.shop}</Text>
          <Text style={styles.item}>
            {order.quantity} × {order.title}
          </Text>

          <View style={styles.paidRow}>
            <Text style={styles.paidText}>Paid online</Text>
            <Text style={styles.price}>${order.price.toFixed(2)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.pickupRow}>
            <Ionicons name="time-outline" size={28} color={colors.primary} />
            <View>
              <Text style={styles.pickupLabel}>PICKUP TODAY</Text>
              <Text style={styles.pickupTime}>{order.pickupTime}</Text>
              {order.address ? <Text style={styles.muted}>{order.address}</Text> : null}
            </View>
          </View>
        </View>

        {order.status === 'Picked up' ? (
          <View style={styles.doneBox}>
            <Ionicons name="checkmark-circle" size={26} color={colors.primary} />
            <Text style={styles.doneText}>This bag has been collected. Thanks for saving food!</Text>
          </View>
        ) : (
          <View>
            <View style={styles.infoBox}>
              <Ionicons name="shield-checkmark-outline" size={26} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Verify before handing over</Text>
                <Text style={styles.infoText}>
                  Match the pickup code to this order. Mark as picked up only after the bag is collected.
                </Text>
              </View>
            </View>

            <PrimaryButton
              title="Scan QR code"
              icon="scan-outline"
              onPress={() => navigation.navigate('ScanCode', { orderId: order.id })}
              style={styles.button}
            />
            {order.status === 'Reserved' && (
              <SecondaryButton
                title="Mark as ready"
                icon="bag-check-outline"
                textColor={colors.primaryDark}
                onPress={() => updateStatus('Ready')}
                style={styles.button}
              />
            )}
            <SecondaryButton
              title="Mark as picked up"
              icon="checkmark"
              textColor={colors.primaryDark}
              onPress={confirmPickedUp}
              style={styles.button}
            />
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
    paddingTop: 4,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: fontSize.heading,
    color: colors.accent,
  },
  customer: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: radius.md,
    marginBottom: 14,
  },
  item: {
    fontSize: fontSize.heading - 2,
    color: colors.text,
    marginTop: 4,
  },
  paidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  paidText: {
    fontSize: fontSize.body,
    color: colors.primaryDark,
  },
  price: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  pickupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pickupLabel: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  pickupTime: {
    fontSize: 22,
    color: colors.text,
    marginVertical: 2,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 18,
  },
  infoTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.text,
  },
  infoText: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  button: {
    marginTop: 12,
  },
  doneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 18,
  },
  doneText: {
    flex: 1,
    fontSize: fontSize.body,
    color: colors.primaryDark,
  },
});
