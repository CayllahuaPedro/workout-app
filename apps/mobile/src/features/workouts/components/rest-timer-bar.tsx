import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatClock } from '../../../ui/format';
import { fadeOut, springIn } from '../../../ui/motion/presets';
import { colors, fonts, radii, spacing } from '../../../ui/theme';

interface RestTimerBarProps {
  remainingSeconds: number;
  onAdjust(deltaSeconds: number): void;
  onSkip(): void;
}

export function RestTimerBar({ remainingSeconds, onAdjust, onSkip }: RestTimerBarProps) {
  const insets = useSafeAreaInsets();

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
});
