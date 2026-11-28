import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { colors, fontSize } from '../../constants/theme';

export default function PartnerProfileScreen({ navigation }) {
  const logOut = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await signOut(auth);
          navigation.reset({ index: 0, routes: [{ name: 'PartnerLogin' }] });
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your restaurant</Text>
      <Text style={styles.name}>{auth.currentUser?.displayName}</Text>

      <TouchableOpacity style={styles.logout} onPress={logOut}>
        <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: fontSize.heading,
    fontWeight: '700',
    color: colors.text,
  },
  name: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: 8,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 28,
  },
  logoutText: {
    fontSize: fontSize.body + 1,
    color: colors.textMuted,
  },
});
