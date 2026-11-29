import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import PartnerDealCard from '../../components/PartnerDealCard';
import { colors, fontSize, radius, layout } from '../../constants/theme';

export default function ManageDealsScreen({ navigation, route }) {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');
  const [banner, setBanner] = useState(null);

  // show the green banner after a new deal is published
  useEffect(() => {
    if (route.params?.publishedBags) {
      setBanner(route.params.publishedBags);
      setTab('active');
      navigation.setParams({ publishedBags: null });
    }
  }, [route.params?.publishedBags]);

  useEffect(() => {
    const dealsQuery = query(collection(db, 'deals'), where('partnerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(
      dealsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        // newest deals first
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setDeals(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  const activeDeals = deals.filter((deal) => deal.status === 'active' && deal.bagsLeft > 0);
  const pausedDeals = deals.filter((deal) => deal.status === 'paused' && deal.bagsLeft > 0);
  const soldOutDeals = deals.filter((deal) => deal.bagsLeft === 0);

  let shownDeals = activeDeals;
  if (tab === 'paused') shownDeals = pausedDeals;
  if (tab === 'soldout') shownDeals = soldOutDeals;

  const togglePause = async (deal) => {
    const newStatus = deal.status === 'active' ? 'paused' : 'active';
    try {
      await updateDoc(doc(db, 'deals', deal.id), { status: newStatus });
    } catch (error) {
      Alert.alert('Error', 'Could not update the deal. Please try again.');
    }
  };

  const tabs = [
    { key: 'active', label: 'Active (' + activeDeals.length + ')' },
    { key: 'paused', label: 'Paused (' + pausedDeals.length + ')' },
    { key: 'soldout', label: 'Sold out' },
  ];

  // a deal added in the last 10 minutes gets a "Just added" label
  const isNew = (deal) => {
    if (!deal.createdAt) return true;
    return Date.now() / 1000 - deal.createdAt.seconds < 600;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage deals</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddDeal')}>
          <Ionicons name="add" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {banner && (
          <View style={styles.banner}>
            <Ionicons name="checkmark-circle-outline" size={28} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Deal published</Text>
              <Text style={styles.bannerText}>Your {banner} bags are now live.</Text>
            </View>
            <TouchableOpacity onPress={() => setBanner(null)}>
              <Ionicons name="close" size={22} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.tabs}>
          {tabs.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.tab, tab === item.key && styles.tabActive]}
              onPress={() => setTab(item.key)}
            >
              <Text style={[styles.tabText, tab === item.key && styles.tabTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />}

        {!loading && shownDeals.length === 0 && (
          <Text style={styles.empty}>
            {tab === 'active' && 'No active deals. Tap + to add one.'}
            {tab === 'paused' && 'No paused deals.'}
            {tab === 'soldout' && 'No sold out deals yet.'}
          </Text>
        )}

        {shownDeals.map((deal) => (
          <PartnerDealCard key={deal.id} deal={deal} highlight={tab === 'active' && isNew(deal)}>
            {tab !== 'soldout' && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => navigation.navigate('AddDeal', { dealId: deal.id })}
                >
                  <Ionicons name="pencil-outline" size={20} color={colors.primary} />
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => togglePause(deal)}>
                  <Ionicons
                    name={deal.status === 'active' ? 'pause-outline' : 'play-outline'}
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.actionText}>{deal.status === 'active' ? 'Pause' : 'Resume'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </PartnerDealCard>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  title: {
    fontSize: fontSize.title,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    paddingTop: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 16,
  },
  bannerTitle: {
    fontSize: fontSize.body + 1,
    color: colors.primaryDark,
  },
  bannerText: {
    fontSize: fontSize.small + 1,
    color: colors.primaryDark,
    marginTop: 2,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E5E9E4',
    borderRadius: radius.lg,
    padding: 5,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.card,
  },
  tabText: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },
  empty: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionText: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primary,
  },
});
