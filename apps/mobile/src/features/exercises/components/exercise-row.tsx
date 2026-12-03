import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';
import { formatMuscleGroup } from '../vocabulary';
import { ExerciseThumbnail } from './exercise-thumbnail';

interface ExerciseRowProps {
  exercise: Exercise;
  onPress(): void;
}

export function ExerciseRow({ exercise, onPress }: ExerciseRowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button">
      <ExerciseThumbnail exercise={exercise} size={56} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text style={styles.meta}>
          {formatMuscleGroup(exercise.muscleGroup)} · {exercise.equipment}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surfaceAlt },
  text: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 2, textTransform: 'capitalize' },
});
