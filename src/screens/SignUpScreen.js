import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../components/FormScrollView';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { getAuthErrorMessage } from '../utils/authErrors';
import Logo from '../components/Logo';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import { colors, fontSize, layout } from '../constants/theme';

export default function SignUpScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (name.trim() === '' || email.trim() === '' || password === '') {
      Alert.alert('Missing details', 'Please fill in all fields.');
      return;
    }
    if (password.length < 8 || !/[0-9]/.test(password)) {
      Alert.alert('Weak password', 'Password must be at least 8 characters and include a number.');
      return;
    }

    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(result.user, { displayName: name.trim() });

      // save the user's details and role in Firestore
      await setDoc(doc(db, 'users', result.user.uid), {
        name: name.trim(),
        email: email.trim(),
        role: 'customer',
        createdAt: serverTimestamp(),
      });

      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (error) {
      Alert.alert('Sign up failed', getAuthErrorMessage(error.code));
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FormScrollView contentContainerStyle={styles.content}>
        <Logo size={30} />

        <Text style={styles.title}>Good food starts here</Text>
        <Text style={styles.subtitle}>Create an account. Make every bite count.</Text>

        <InputField label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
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
          placeholder="Create a password"
          secure
          hint="At least 8 characters, including a number."
        />

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : (
          <PrimaryButton title="Create account" onPress={handleSignUp} style={styles.button} />
        )}

        <Text style={styles.terms}>By joining, you agree to our Terms of service and Privacy policy.</Text>

        <View style={styles.loginRow}>
          <Text style={styles.muted}>Already part of the community? </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>Log in</Text>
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
  button: {
    marginTop: 8,
  },
  loader: {
    marginTop: 16,
    height: 56,
  },
  terms: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
    lineHeight: 20,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
  muted: {
    fontSize: fontSize.small + 1,
    color: colors.textMuted,
  },
  link: {
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.primary,
  },
});
