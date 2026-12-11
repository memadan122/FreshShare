import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

// saved on this phone only
const LOCK_KEY = 'biometricLock';

// true if the phone has Face ID / fingerprint and the user has set it up
export async function isBiometricAvailable() {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && isEnrolled;
}

// name to show on buttons, e.g. "Face ID" or "fingerprint"
export async function getBiometricName() {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  const hasFace = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);

  if (Platform.OS === 'ios') {
    return hasFace ? 'Face ID' : 'Touch ID';
  }
  return hasFace ? 'face unlock' : 'fingerprint';
}

export async function isLockOn() {
  const value = await AsyncStorage.getItem(LOCK_KEY);
  return value === 'true';
}

export async function setLockOn(on) {
  await AsyncStorage.setItem(LOCK_KEY, on ? 'true' : 'false');
}

// shows the phone's Face ID / fingerprint prompt, returns true if it worked
export async function unlockWithBiometrics(message) {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: message,
    cancelLabel: 'Cancel',
  });
  return result.success;
}
