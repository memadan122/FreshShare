import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

// fades and slides its content up a little when it first appears
export default function FadeInView({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const moveUp = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay: delay, useNativeDriver: true }),
      Animated.timing(moveUp, { toValue: 0, duration: 350, delay: delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity: opacity, transform: [{ translateY: moveUp }] }]}>
      {children}
    </Animated.View>
  );
}
