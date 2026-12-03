import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SPRING } from './motion/presets';

export function CheckPop({ active, children }: { active: boolean; children: ReactNode }) {
  const scale = useSharedValue(1);
  const wasActive = useRef(active);

  useEffect(() => {
    const turnedOn = active && !wasActive.current;
    wasActive.current = active;
    if (turnedOn) scale.value = withSequence(withTiming(0.6, { duration: 60 }), withSpring(1, { damping: 8, stiffness: SPRING.stiffness }));
  }, [active, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
