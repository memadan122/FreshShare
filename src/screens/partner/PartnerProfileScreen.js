import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert, Linking, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { supportEmail } from '../../data/user';
import { changeProfilePhoto } from '../../utils/profilePhoto';
import PrimaryButton from '../../components/PrimaryButton';
import PhotoViewer from '../../components/PhotoViewer';
import BiometricToggle from '../../components/BiometricToggle';
import { colors, fontSize, radius, layout } from '../../constants/theme';

export default function PartnerProfileScreen({ navigation }) {
  const [business, setBusiness] = useState({});
  const [showPhoto, setShowPhoto] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'users', auth.currentUser.uid), (userDoc) => {
      setBusiness(userDoc.data() || {});
    }, () => {
      // ignore errors, e.g. while logging out
    });
    return unsubscribe;
  }, []);

  const name = business.name || auth.currentUser.displayName || '';
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const contactSupport = () => {
    Linking.openURL('mailto:' + supportEmail + '?subject=Partner%20help').catch(() => {
      Alert.alert('No email app', 'Please email us at ' + supportEmail);
    });
  };

  const logOut = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          // leave the app screens first so their live listeners stop
          navigation.reset({ index: 0, routes: [{ name: 'PartnerLogin' }] });
          await signOut(auth);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your restaurant</Text>

        <View style={styles.card}>
          <Image source={require('../../../assets/images/bakery-shop.jpg')} style={styles.cover} />

          <View style={styles.nameRow}>
            <TouchableOpacity
              onPress={() => (business.photo ? setShowPhoto(true) : changeProfilePhoto(false))}
              onLongPress={() => changeProfilePhoto(!!business.photo)}
            >
              {business.photo ? (
                <Image source={{ uri: business.photo }} style={styles.logo} />
              ) : (
                <View style={styles.logo}>
                  <Ionicons name="sunny-outline" size={26} color={colors.accent} />
                  <Text style={styles.logoText}>{initials}</Text>
                </View>
              )}
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={14} color={colors.white} />
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.muted}>
                {business.businessType || 'Food shop'}
                {business.address ? ' · ' + business.address : ''}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={() => changeProfilePhoto(!!business.photo)}>
          <Text style={styles.photoLink}>{business.photo ? 'Change logo photo' : 'Add a logo photo'}</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <View style={[styles.infoRow, styles.infoBorder]}>
            <Ionicons name="location-outline" size={24} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Address</Text>
              <Text style={styles.muted}>{business.address || 'Not added yet'}</Text>
            </View>
          </View>
          <View style={[styles.infoRow, styles.infoBorder]}>
            <Ionicons name="time-outline" size={24} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Opening hours</Text>
              <Text style={styles.muted}>{business.openingHours || 'Not added yet'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={24} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Contact</Text>
              <Text style={styles.muted}>{business.email || auth.currentUser.email}</Text>
              {business.phone ? <Text style={styles.muted}>{business.phone}</Text> : null}
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <BiometricToggle />
        </View>

        <PrimaryButton
          title="Edit profile"
          icon="pencil-outline"
          onPress={() => navigation.navigate('EditProfile')}
          style={styles.editButton}
        />

        <TouchableOpacity style={styles.helpRow} onPress={contactSupport}>
          <Ionicons name="help-circle-outline" size={24} color={colors.textMuted} />
          <Text style={styles.helpText}>Partner help & support</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.logout} onPress={logOut}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>

      <PhotoViewer
        visible={showPhoto}
        source={business.photo ? { uri: business.photo } : null}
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginTop: 18,
  },
  cover: {
    width: '100%',
    height: 130,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: fontSize.small,
    fontWeight: '700',
    color: colors.accent,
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
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 2,
  },
  photoLink: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 10,
    textAlign: 'right',
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 14,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  infoBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  editButton: {
    marginTop: 18,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 4,
    marginTop: 8,
  },
  helpText: {
    flex: 1,
    fontSize: fontSize.body + 1,
    color: colors.textMuted,
  },
  logout: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  logoutText: {
    fontSize: fontSize.body + 1,
    color: colors.textMuted,
  },
});
