import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';
import { ExerciseThumbnail } from './exercise-thumbnail';
import { useExerciseName, useT } from '../../../i18n/use-language';

interface ExerciseRowProps {
  exercise: Exercise;
  onPress(): void;
}

export function ExerciseRow({ exercise, onPress }: ExerciseRowProps) {
  const t = useT();
  const exerciseName = useExerciseName();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button">
      <ExerciseThumbnail exercise={exercise} size={56} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {exerciseName(exercise.name)}
        </Text>
        <Text style={styles.meta}>
          {t(`muscle.${exercise.muscleGroup}`)} · {t(`equipment.${exercise.equipment}`)}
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
  meta: { color: colors.textMuted, fontWeight: '600', fontSize: 12, marginTop: 2 },
});
