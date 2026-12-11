import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import PrimaryButton from '../components/PrimaryButton';
import { getBiometricName, unlockWithBiometrics } from '../utils/biometrics';
import { colors, fontSize, radius, layout } from '../constants/theme';

// shown when the user has turned on Face ID / fingerprint unlock
export default function UnlockScreen({ navigation, route }) {
  // "Main" for customers, "PartnerMain" for restaurant partners
  const { next } = route.params;
  const [name, setName] = useState('Face ID');
  const [failed, setFailed] = useState(false);

  const firstName = (auth.currentUser?.displayName || '').split(' ')[0];

  const tryUnlock = async () => {
    setFailed(false);
    const success = await unlockWithBiometrics('Unlock FreshShare');
    if (success) {
      navigation.replace(next);
    } else {
      setFailed(true);
    }
  };

  // ask straight away when the screen opens
  useEffect(() => {
    getBiometricName().then(setName).catch(() => {});
    tryUnlock();
  }, []);

  const usePassword = async () => {
    navigation.reset({ index: 0, routes: [{ name: next === 'PartnerMain' ? 'PartnerLogin' : 'Login' }] });
    await signOut(auth);
  };

  const isFace = name === 'Face ID' || name === 'face unlock';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <View style={styles.iconBox}>
          <Ionicons name={isFace ? 'scan-outline' : 'finger-print-outline'} size={56} color={colors.primary} />
        </View>

        <Text style={styles.title}>Welcome back{firstName ? ', ' + firstName : ''}</Text>
        <Text style={styles.subtitle}>
          {failed ? 'That didn’t work. Please try again.' : 'Use ' + name + ' to unlock FreshShare.'}
        </Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton title={'Unlock with ' + name} icon="lock-open-outline" onPress={tryUnlock} />
        <TouchableOpacity onPress={usePassword}>
          <Text style={styles.link}>Use password instead</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconBox: {
    width: 110,
    height: 110,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 24,
  },
  link: {
    textAlign: 'center',
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 18,
  },
});
