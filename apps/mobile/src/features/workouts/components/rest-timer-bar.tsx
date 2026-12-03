import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatClock } from '../../../ui/format';
import { remainingFraction, type RestTimer } from '../../rest-timer/rest-timer';
import { fadeOut, springIn } from '../../../ui/motion/presets';
import { colors, fonts, radii, spacing } from '../../../ui/theme';

interface RestTimerBarProps {
  timer: RestTimer;
  remainingSeconds: number;
  onAdjust(deltaSeconds: number): void;
  onSkip(): void;
}

export function RestTimerBar({ timer, remainingSeconds, onAdjust, onSkip }: RestTimerBarProps) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(1);
  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  useEffect(() => {
    const now = Date.now();
    progress.value = remainingFraction(timer, now);
    progress.value = withTiming(0, { duration: Math.max(0, timer.endsAt - now), easing: Easing.linear });
  }, [timer, progress]);

  return (
    <Animated.View entering={springIn()} exiting={fadeOut} style={[styles.bar, { bottom: spacing.lg + insets.bottom }]}>
      <Ionicons name="timer-outline" size={22} color={colors.onAccent} />
      <Text style={styles.time}>{formatClock(remainingSeconds)}</Text>
      <Pressable style={styles.chip} onPress={() => onAdjust(-15)} accessibilityLabel="Subtract 15 seconds">
        <Text style={styles.chipText}>−15</Text>
      </Pressable>
      <Pressable style={styles.chip} onPress={() => onAdjust(15)} accessibilityLabel="Add 15 seconds">
        <Text style={styles.chipText}>+15</Text>
      </Pressable>
      <Pressable style={styles.chip} onPress={onSkip} accessibilityLabel="Skip rest">
        <Text style={styles.chipText}>Skip</Text>
      </Pressable>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  time: { flex: 1, color: colors.onAccent, fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
  chip: { backgroundColor: colors.onAccent, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  chipText: { color: colors.accent, fontFamily: fonts.display, fontSize: 15, letterSpacing: 0.5, textTransform: 'uppercase' },
  track: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: 5, height: 3, borderRadius: 2, backgroundColor: 'rgba(10, 10, 10, 0.2)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.onAccent },
});
