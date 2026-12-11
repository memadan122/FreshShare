import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import BiometricToggle from '../components/BiometricToggle';
import { colors, fontSize, radius, layout } from '../constants/theme';

const defaultSettings = {
  pickupReminders: true,
  favoriteAlerts: true,
  news: false,
  useLocation: true,
};

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState(defaultSettings);

  // load saved settings from Firestore
  useEffect(() => {
    const loadSettings = async () => {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (userDoc.exists() && userDoc.data().settings) {
        setSettings({ ...defaultSettings, ...userDoc.data().settings });
      }
    };
    loadSettings().catch(() => {});
  }, []);

  const toggle = (key) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    setDoc(doc(db, 'users', auth.currentUser.uid), { settings: updated }, { merge: true }).catch(() => {
      Alert.alert('Not saved', 'Could not save your settings. Check your connection.');
    });
  };

  const renderToggle = (key, title, text, last) => (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{text}</Text>
      </View>
      <Switch
        value={settings[key]}
        onValueChange={() => toggle(key)}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );

  const showInfo = (title) => {
    Alert.alert(title, 'This page will be available soon.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          {renderToggle('pickupReminders', 'Pickup reminders', 'A helpful nudge before your pickup window.')}
          {renderToggle('favoriteAlerts', 'Favorite shop alerts', 'Be first to know when saved shops add bags.')}
          {renderToggle('news', 'FreshShare news', 'Community stories and occasional offers.', true)}
        </View>

        <Text style={styles.section}>SECURITY</Text>
        <View style={styles.card}>
          <BiometricToggle />
        </View>

        <Text style={styles.section}>LOCATION</Text>
        <View style={styles.card}>
          {renderToggle('useLocation', 'Use my location', 'Find delicious deals close to where you are.')}
          <TouchableOpacity style={styles.row} onPress={() => showInfo('Your neighborhood')}>
            <Ionicons name="location-outline" size={24} color={colors.primary} />
            <View style={[styles.rowText, { marginLeft: 14 }]}>
              <Text style={styles.rowTitle}>Your neighborhood</Text>
              <Text style={styles.rowSub}>Perth, Western Australia</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.note}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
          <Text style={styles.noteText}>Your location is only used to show nearby shops.</Text>
        </View>

        <Text style={styles.section}>ABOUT</Text>
        <View style={styles.card}>
          <TouchableOpacity style={[styles.row, styles.rowBorder]} onPress={() => showInfo('Privacy policy')}>
            <Ionicons name="lock-closed-outline" size={24} color={colors.primary} />
            <Text style={[styles.rowTitle, styles.linkText]}>Privacy policy</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => showInfo('Terms of service')}>
            <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            <Text style={[styles.rowTitle, styles.linkText]}>Terms of service</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>FreshShare 1.0.0 · Made for a less wasteful world.</Text>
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
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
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
  section: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: {
    flex: 1,
    marginRight: 12,
  },
  rowTitle: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  rowSub: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
  },
  linkText: {
    flex: 1,
    marginLeft: 14,
    fontWeight: '400',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  noteText: {
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  footer: {
    textAlign: 'center',
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginTop: 24,
    marginBottom: 12,
  },
});
