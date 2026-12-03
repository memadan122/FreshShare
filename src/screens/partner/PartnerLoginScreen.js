import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../../components/FormScrollView';
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { getAuthErrorMessage } from '../../utils/authErrors';
import Logo from '../../components/Logo';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, fontSize, radius, layout } from '../../constants/theme';

export default function PartnerLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (email.trim() === '' || password === '') {
      Alert.alert('Missing details', 'Please enter your business email and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);

      // only partner accounts can use this login
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists() || userDoc.data().role !== 'partner') {
        await signOut(auth);
        Alert.alert('Not a partner account', 'This account is for customers. Please use Customer login.');
        setLoading(false);
        return;
      }

      navigation.reset({ index: 0, routes: [{ name: 'PartnerMain' }] });
    } catch (error) {
      Alert.alert('Login failed', getAuthErrorMessage(error.code));
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (email.trim() === '') {
      Alert.alert('Enter your email', 'Type your business email above first.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert('Check your email', 'We sent you a link to reset your password.');
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error.code));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FormScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoRow}>
          <Logo size={30} />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PARTNER</Text>
          </View>
        </View>

        <Text style={styles.title}>Partner login</Text>
        <Text style={styles.subtitle}>A fresh start for your surplus.{'\n'}Welcome back to your neighborhood.</Text>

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
          placeholder="Enter your password"
          secure
        />

        <TouchableOpacity style={styles.forgot} onPress={handleForgotPassword}>
          <Text style={styles.link}>Forgot password?</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : (
          <PrimaryButton title="Log in" onPress={handleLogin} />
        )}

        <TouchableOpacity style={styles.register} onPress={() => navigation.navigate('PartnerRegister')}>
          <Text style={[styles.link, styles.registerText]}>Register your business</Text>
        </TouchableOpacity>

        <View style={styles.promo}>
          <Image source={require('../../../assets/images/bakery-bag-square.jpg')} style={styles.promoImage} />
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTitle}>Good food. A second chance.</Text>
            <Text style={styles.muted}>Turn today's extra bakes into tomorrow's regulars.</Text>
          </View>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.muted}>Here to save food? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Customer login</Text>
          </TouchableOpacity>
        </View>
      </FormScrollView>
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
    paddingTop: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  title: {
    marginTop: 28,
    fontSize: fontSize.title,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 28,
    fontSize: fontSize.body,
    lineHeight: 24,
    color: colors.textMuted,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  link: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primary,
  },
  loader: {
    height: 56,
  },
  register: {
    alignItems: 'center',
    marginTop: 20,
  },
  registerText: {
    fontSize: fontSize.body,
  },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 12,
    marginTop: 40,
  },
  promoImage: {
    width: 80,
    height: 90,
    borderRadius: radius.md,
  },
  promoTitle: {
    fontSize: fontSize.body,
    color: colors.text,
    marginBottom: 4,
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
});
