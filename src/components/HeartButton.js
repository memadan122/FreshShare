import { useRef } from 'react';
import { Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

// heart that does a quick "pop" when tapped
export default function HeartButton({ liked, onPress, style, size = 22 }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.35, duration: 120, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();

    if (onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity style={style} onPress={handlePress} activeOpacity={0.8}>
      <Animated.View style={{ transform: [{ scale: scale }] }}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={size} color={colors.primary} />
      </Animated.View>
    </TouchableOpacity>
  );
}
