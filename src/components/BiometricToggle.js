import { useEffect, useState } from 'react';
import { View, Text, Switch, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  isBiometricAvailable,
  getBiometricName,
  isLockOn,
  setLockOn,
  unlockWithBiometrics,
} from '../utils/biometrics';
import { colors, fontSize } from '../constants/theme';

// switch for "Unlock with Face ID / fingerprint", used in both apps
export default function BiometricToggle() {
  const [enabled, setEnabled] = useState(false);
  const [name, setName] = useState('Face ID');

  useEffect(() => {
    isLockOn().then(setEnabled);
    getBiometricName().then(setName).catch(() => {});
  }, []);

  const handleToggle = async (turnOn) => {
    if (!turnOn) {
      await setLockOn(false);
      setEnabled(false);
      return;
    }

    const available = await isBiometricAvailable();
    if (!available) {
      Alert.alert(
        'Not available',
        'Set up Face ID or a fingerprint in your phone settings first, then try again.'
      );
      return;
    }

    // check it works before turning it on
    const success = await unlockWithBiometrics('Confirm to turn on ' + name);
    if (success) {
      await setLockOn(true);
      setEnabled(true);
    }
  };

  return (
    <View style={styles.row}>
      <Ionicons
        name={name === 'Face ID' || name === 'face unlock' ? 'scan-outline' : 'finger-print-outline'}
        size={24}
        color={colors.primary}
      />
      <View style={styles.text}>
        <Text style={styles.title}>Unlock with {name}</Text>
        <Text style={styles.sub}>Ask for {name} each time you open the app.</Text>
      </View>
      <Switch
        value={enabled}
        onValueChange={handleToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  text: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.text,
  },
  sub: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    marginTop: 4,
  },
});
