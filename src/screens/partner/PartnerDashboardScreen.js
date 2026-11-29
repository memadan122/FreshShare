import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import PrimaryButton from '../../components/PrimaryButton';
import PartnerDealCard from '../../components/PartnerDealCard';
import { colors, fontSize, radius, layout } from '../../constants/theme';

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// rough weight of food in one surprise bag
const KG_PER_BAG = 0.75;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export default function PartnerDashboardScreen({ navigation }) {
  const [business, setBusiness] = useState(null);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser.uid;

    getDoc(doc(db, 'users', uid)).then((userDoc) => {
      if (userDoc.exists()) {
        setBusiness(userDoc.data());
      }
    });

    // listen for changes to this partner's deals
    const dealsQuery = query(collection(db, 'deals'), where('partnerId', '==', uid));
    const unsubscribe = onSnapshot(
      dealsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        setDeals(list);
        setLoading(false);
      },
      () => setLoading(false)
    );

    return unsubscribe;
  }, []);

  const activeDeals = deals.filter((deal) => deal.status === 'active');

  let bagsSold = 0;
  let revenue = 0;
  deals.forEach((deal) => {
    bagsSold += deal.sold;
    revenue += deal.sold * deal.price;
  });
  const foodSaved = Math.round(bagsSold * KG_PER_BAG);

  const today = new Date();
  const dateText = days[today.getDay()] + ', ' + months[today.getMonth()] + ' ' + today.getDate();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.name}>{business?.name || auth.currentUser.displayName}</Text>
            <Text style={styles.muted}>
              {dateText}
              {business?.address ? ' · ' + business.address : ''}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.bell}
            onPress={() => Alert.alert('Notifications', 'You have no new notifications.')}
          >
            <Ionicons name="notifications-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Today's little wins</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="bag-handle-outline" size={24} color={colors.primary} />
            <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>{bagsSold}</Text>
            <Text style={styles.muted}>Bags sold</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="wallet-outline" size={24} color={colors.primary} />
            <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>${revenue.toFixed(2)}</Text>
            <Text style={styles.muted}>Revenue</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="leaf-outline" size={24} color={colors.primary} />
            <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>{foodSaved} kg</Text>
            <Text style={styles.muted}>Food saved</Text>
          </View>
        </View>

        <PrimaryButton
          title="Add new deal"
          icon="add"
          onPress={() => navigation.navigate('AddDeal')}
          style={styles.addButton}
        />

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Today's active deals</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Deals')}>
            <Text style={styles.link}>Manage all</Text>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color={colors.primary} />}

        {!loading && activeDeals.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="pricetag-outline" size={32} color={colors.textMuted} />
            <Text style={styles.emptyText}>No active deals yet. Add your first surprise bag!</Text>
          </View>
        )}

        {activeDeals.map((deal) => (
          <PartnerDealCard key={deal.id} deal={deal} onPress={() => navigation.navigate('Deals')} />
        ))}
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
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  greeting: {
    fontSize: fontSize.body,
    color: colors.textMuted,
  },
  name: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.text,
    marginVertical: 2,
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  bell: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: fontSize.heading,
    fontWeight: '600',
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginTop: 10,
    marginBottom: 2,
  },
  addButton: {
    marginTop: 18,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  link: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 12,
  },
  empty: {
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
  },
});
