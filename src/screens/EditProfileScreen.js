import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../components/FormScrollView';
import { Ionicons } from '@expo/vector-icons';
import { updateProfile } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import { colors, layout } from '../constants/theme';

// used by both customers and restaurant partners
export default function EditProfileScreen({ navigation }) {
  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [hours, setHours] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, 'users', auth.currentUser.uid)).then((userDoc) => {
      const data = userDoc.data() || {};
      setRole(data.role || 'customer');
      setName(data.name || auth.currentUser.displayName || '');
      setAddress(data.address || '');
      setPhone(data.phone || '');
      setHours(data.openingHours || '');
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    if (name.trim() === '') {
      Alert.alert('Missing name', 'Please enter a name.');
      return;
    }

    setSaving(true);
    try {
      const changes = { name: name.trim() };
      if (role === 'partner') {
        changes.address = address.trim();
        changes.phone = phone.trim();
        changes.openingHours = hours.trim();
      }
      await updateDoc(doc(db, 'users', auth.currentUser.uid), changes);
      await updateProfile(auth.currentUser, { displayName: name.trim() });

      Alert.alert('Saved', 'Your profile has been updated.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', 'Please check your connection and try again.');
    }
    setSaving(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{role === 'partner' ? 'Edit restaurant' : 'Account details'}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FormScrollView contentContainerStyle={styles.content}>
          <InputField
            label={role === 'partner' ? 'Business name' : 'Full name'}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
          />

          <View style={styles.readOnly}>
            <Text style={styles.readOnlyLabel}>Email</Text>
            <Text style={styles.readOnlyValue}>{auth.currentUser.email}</Text>
          </View>

          {role === 'partner' && (
            <View>
              <InputField label="Address" value={address} onChangeText={setAddress} placeholder="Street, suburb" />
              <InputField
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                placeholder="04xx xxx xxx"
                keyboardType="phone-pad"
              />
              <InputField
                label="Opening hours"
                value={hours}
                onChangeText={setHours}
                placeholder="Mon–Sat 7:00 AM–6:00 PM"
              />
            </View>
          )}

          {saving ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ height: 56 }} />
          ) : (
            <PrimaryButton title="Save changes" onPress={handleSave} />
          )}
        </FormScrollView>
      )}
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
  },
  readOnly: {
    marginBottom: 18,
  },
  readOnlyLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  readOnlyValue: {
    fontSize: 16,
    color: colors.textMuted,
  },
});
