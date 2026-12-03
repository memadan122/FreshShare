import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../../components/FormScrollView';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { getAuthErrorMessage } from '../../utils/authErrors';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, fontSize, radius, layout } from '../../constants/theme';

const businessTypes = ['Bakery', 'Restaurant', 'Café', 'Grocery'];

export default function PartnerRegisterScreen({ navigation }) {
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Bakery');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (businessName.trim() === '' || address.trim() === '' || email.trim() === '' || password === '') {
      Alert.alert('Missing details', 'Please fill in business name, address, email and password.');
      return;
    }
    if (password.length < 8 || !/[0-9]/.test(password)) {
      Alert.alert('Weak password', 'Password must be at least 8 characters and include a number.');
      return;
    }

    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(result.user, { displayName: businessName.trim() });

      await setDoc(doc(db, 'users', result.user.uid), {
        name: businessName.trim(),
        businessType: businessType,
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim(),
        role: 'partner',
        createdAt: serverTimestamp(),
      });

      navigation.reset({ index: 0, routes: [{ name: 'PartnerMain' }] });
    } catch (error) {
      Alert.alert('Registration failed', getAuthErrorMessage(error.code));
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register your business</Text>
      </View>

      <FormScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>Join FreshShare and turn your surplus food into happy regulars.</Text>

        <InputField label="Business name" value={businessName} onChangeText={setBusinessName} placeholder="e.g. Sunrise Bakery" />

        <Text style={styles.label}>Business type</Text>
        <View style={styles.chips}>
          {businessTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.chip, businessType === type && styles.chipActive]}
              onPress={() => setBusinessType(type)}
            >
              <Text style={[styles.chipText, businessType === type && styles.chipTextActive]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <InputField label="Address" value={address} onChangeText={setAddress} placeholder="Street, suburb" />
        <InputField label="Phone" value={phone} onChangeText={setPhone} placeholder="04xx xxx xxx" keyboardType="phone-pad" />
        <InputField
          label="Business email"
          value={email}
          onChangeText={setEmail}
          placeholder="hello@yourbusiness.com"
          keyboardType="email-address"
        />
        <InputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Create a password"
          secure
          hint="At least 8 characters, including a number."
        />

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : (
          <PrimaryButton title="Create partner account" onPress={handleRegister} style={styles.button} />
        )}
      </FormScrollView>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  subtitle: {
    fontSize: fontSize.body,
    lineHeight: 24,
    color: colors.textMuted,
    marginBottom: 24,
  },
  label: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.label,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  button: {
    marginTop: 8,
  },
  loader: {
    marginTop: 8,
    height: 56,
  },
});
