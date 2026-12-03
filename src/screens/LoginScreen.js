import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../components/FormScrollView';
import { Ionicons } from '@expo/vector-icons';
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { getAuthErrorMessage } from '../utils/authErrors';
import Logo from '../components/Logo';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { colors, fontSize, radius, layout } from '../constants/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (email.trim() === '' || password === '') {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);

      // make sure this is a customer account
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (userDoc.exists() && userDoc.data().role === 'partner') {
        await signOut(auth);
        Alert.alert('Partner account', 'This is a restaurant partner account. Please use Partner login.');
        setLoading(false);
        return;
      }

      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (error) {
      Alert.alert('Login failed', getAuthErrorMessage(error.code));
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (email.trim() === '') {
      Alert.alert('Enter your email', 'Type your email address above first.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert('Check your email', 'We sent you a link to reset your password.');
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error.code));
    }
  };

  const comingSoon = () => {
    Alert.alert('Coming soon', 'This feature is not ready yet.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <FormScrollView contentContainerStyle={styles.content}>
        <Logo size={30} />

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Your next delicious rescue is waiting.</Text>

        <InputField
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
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

        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.muted}>or continue with</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.socialRow}>
          <SecondaryButton title="Google" icon="logo-google" onPress={comingSoon} style={styles.socialButton} />
          <SecondaryButton title="Apple" icon="logo-apple" onPress={comingSoon} style={styles.socialButton} />
        </View>

        <View style={styles.signupRow}>
          <Text style={styles.muted}>New to FreshShare? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.link}>Sign up</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.banner}>
          <Ionicons name="leaf-outline" size={24} color={colors.primary} />
          <View>
            <Text style={styles.bannerTitle}>Small saves. Real impact.</Text>
            <Text style={styles.muted}>Join your neighborhood in wasting less.</Text>
          </View>
        </View>

        <View style={styles.signupRow}>
          <Text style={styles.muted}>Restaurant partner? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('PartnerLogin')}>
            <Text style={styles.link}>Partner login</Text>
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
    color: colors.textMuted,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  loader: {
    height: 56,
  },
  link: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.primary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    flex: 1,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 40,
  },
  bannerTitle: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
});
