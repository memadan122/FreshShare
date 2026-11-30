import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, Linking, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { supportEmail } from '../data/user';
import { changeProfilePhoto } from '../utils/profilePhoto';
import PhotoViewer from '../components/PhotoViewer';
import { colors, fontSize, radius, layout } from '../constants/theme';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// rough estimates for the impact card
const MEALS_PER_BAG = 2;
const CO2_PER_BAG = 2.5;

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState({});
  const [orders, setOrders] = useState([]);
  const [showPhoto, setShowPhoto] = useState(false);

  useEffect(() => {
    const uid = auth.currentUser.uid;
    const stopUser = onSnapshot(doc(db, 'users', uid), (userDoc) => {
      setProfile(userDoc.data() || {});
    }, () => {
      // ignore errors, e.g. while logging out
    });
    const ordersQuery = query(collection(db, 'orders'), where('customerId', '==', uid));
    const stopOrders = onSnapshot(ordersQuery, (snapshot) => {
      setOrders(snapshot.docs.map((item) => item.data()));
    });
    return () => {
      stopUser();
      stopOrders();
    };
  }, []);

  // work out the impact from the customer's orders
  let bags = 0;
  let moneySaved = 0;
  orders.forEach((order) => {
    bags += order.quantity;
    if (order.originalPrice) {
      moneySaved += (order.originalPrice - order.price) * order.quantity;
    }
  });

  const currentUser = auth.currentUser;
  const name = profile.name || currentUser?.displayName || 'Food saver';
  const email = currentUser?.email || '';

  // e.g. "Madan Bastakoti" -> "MB"
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  let memberSince = '';
  if (currentUser?.metadata?.creationTime) {
    const date = new Date(currentUser.metadata.creationTime);
    memberSince = months[date.getMonth()] + ' ' + date.getFullYear();
  }

  // opens the phone's email app with the support address filled in
  const contactSupport = () => {
    Linking.openURL('mailto:' + supportEmail + '?subject=FreshShare%20help').catch(() => {
      Alert.alert('No email app', 'Please email us at ' + supportEmail);
    });
  };

  const comingSoon = () => {
    Alert.alert('Coming soon', 'This feature is not ready yet.');
  };

  const logOut = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          // leave the app screens first so their live listeners stop
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          await signOut(auth);
        },
      },
    ]);
  };

  const menu = [
    { title: 'Account details', icon: 'person-outline', onPress: () => navigation.navigate('EditProfile') },
    { title: 'Payment methods', icon: 'card-outline', onPress: comingSoon },
    { title: 'Settings', icon: 'settings-outline', onPress: () => navigation.navigate('Settings') },
    { title: 'Help & support', icon: 'help-circle-outline', onPress: contactSupport },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your profile</Text>

        <View style={styles.userRow}>
          <TouchableOpacity
            onPress={() => (profile.photo ? setShowPhoto(true) : changeProfilePhoto(false))}
            onLongPress={() => changeProfilePhoto(!!profile.photo)}
          >
            {profile.photo ? (
              <Image source={{ uri: profile.photo }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={14} color={colors.white} />
            </View>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.email}>{email}</Text>
            {memberSince !== '' && <Text style={styles.since}>Food saver since {memberSince}</Text>}
            <TouchableOpacity onPress={() => changeProfilePhoto(!!profile.photo)}>
              <Text style={styles.photoLink}>{profile.photo ? 'Change photo' : 'Add a photo'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statsHeader}>
            <Text style={styles.statsTitle}>Your little saves add up</Text>
            <Ionicons name="leaf-outline" size={24} color={colors.white} />
          </View>

          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>{bags * MEALS_PER_BAG}</Text>
              <Text style={styles.statLabel}>meals saved</Text>
            </View>
            <View>
              <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>${Math.round(moneySaved)}</Text>
              <Text style={styles.statLabel}>money saved</Text>
            </View>
            <View>
              <Text style={styles.statNumber} numberOfLines={1} adjustsFontSizeToFit>{Math.round(bags * CO2_PER_BAG)} kg</Text>
              <Text style={styles.statLabel}>CO₂ avoided</Text>
            </View>
          </View>

          <Text style={styles.statsNote}>A happier planet, one surprise bag at a time.</Text>
        </View>

        <View style={styles.menu}>
          {menu.map((item, index) => (
            <TouchableOpacity
              key={item.title}
              style={[styles.menuItem, index < menu.length - 1 && styles.menuBorder]}
              onPress={item.onPress}
            >
              <Ionicons name={item.icon} size={24} color={colors.primary} />
              <Text style={styles.menuText}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logout} onPress={logOut}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>

      <PhotoViewer
        visible={showPhoto}
        source={profile.photo ? { uri: profile.photo } : null}
        onClose={() => setShowPhoto(false)}
      />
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
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoLink: {
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 6,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.accent,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  email: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 2,
  },
  since: {
    fontSize: fontSize.small,
    color: colors.primary,
    marginTop: 4,
  },
  statsCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
    marginTop: 24,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsTitle: {
    fontSize: fontSize.heading - 2,
    fontWeight: '600',
    color: colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
  },
  statLabel: {
    fontSize: fontSize.small,
    color: colors.white,
    marginTop: 2,
  },
  statsNote: {
    fontSize: fontSize.small,
    color: colors.white,
    marginTop: 16,
  },
  menu: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuText: {
    flex: 1,
    fontSize: fontSize.body + 1,
    color: colors.text,
  },
  logout: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 28,
    marginBottom: 12,
  },
  logoutText: {
    fontSize: fontSize.body + 1,
    color: colors.textMuted,
  },
});
