import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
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
      <ExerciseThumbnail exercise={exercise} label={exerciseName(exercise.name)} size={52} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {exerciseName(exercise.name)}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {t(`muscle.${exercise.muscleGroup}`)}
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
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  pressed: { backgroundColor: colors.surfaceAlt },
  text: { flex: 1 },
  name: { color: colors.text, fontSize: 17, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 15, marginTop: 2 },
});
