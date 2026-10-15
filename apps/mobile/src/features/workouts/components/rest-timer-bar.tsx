import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatClock } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';

interface RestTimerBarProps {
  remainingSeconds: number;
  onAdjust(deltaSeconds: number): void;
  onSkip(): void;
}

export function RestTimerBar({ remainingSeconds, onAdjust, onSkip }: RestTimerBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { bottom: spacing.lg + insets.bottom }]}>
      <Ionicons name="timer-outline" size={22} color={colors.text} />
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
    </View>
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
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: spacing.md,
  },
  time: { flex: 1, color: colors.text, fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chip: { backgroundColor: 'rgba(0, 0, 0, 0.25)', borderRadius: 8, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  chipText: { color: colors.text, fontWeight: '600' },
});
