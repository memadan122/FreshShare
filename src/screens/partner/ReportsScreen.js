import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSize } from '../../constants/theme';

export default function ReportsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sales & impact</Text>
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
});
