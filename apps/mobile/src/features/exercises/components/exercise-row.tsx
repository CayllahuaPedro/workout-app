import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, spacing } from '../../../ui/theme';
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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surfaceAlt },
  text: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: colors.textMuted, fontFamily: fonts.displaySemi, fontSize: 12, letterSpacing: 1.2, marginTop: 2, textTransform: 'uppercase' },
});
