import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';

interface ExerciseRowProps {
  exercise: Exercise;
  onPress(): void;
}

export function ExerciseRow({ exercise, onPress }: ExerciseRowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button">
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={styles.meta}>
        {exercise.equipment} · {exercise.muscleGroup || 'No muscle group'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  pressed: { backgroundColor: colors.surfaceAlt },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 2, textTransform: 'capitalize' },
});
