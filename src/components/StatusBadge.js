import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSize, radius } from '../constants/theme';

// coloured pill for an order status: Reserved, Ready or Picked up
export default function StatusBadge({ status }) {
  let background = colors.accentLight;
  let textColor = colors.accent;

  if (status === 'Ready') {
    background = colors.primaryLight;
    textColor = colors.primaryDark;
  }
  if (status === 'Picked up') {
    background = '#EEF0EC';
    textColor = colors.textMuted;
  }

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.text, { color: textColor }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  text: {
    fontSize: fontSize.small,
    fontWeight: '600',
  },
});
