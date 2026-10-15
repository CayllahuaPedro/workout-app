import { Pressable, StyleSheet, Text } from 'react-native';
import { formatDate, formatDuration } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';
import type { WorkoutListItem } from '../workout-repository';

interface WorkoutHistoryCardProps {
  workout: WorkoutListItem;
  onPress(): void;
}

export function WorkoutHistoryCard({ workout, onPress }: WorkoutHistoryCardProps) {
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button">
      <Text style={styles.name}>{workout.name}</Text>
      <Text style={styles.meta}>
        {formatDate(workout.startedAt)} · {formatDuration(workout.finishedAt - workout.startedAt)}
      </Text>
      <Text style={styles.exercises} numberOfLines={2}>
        {workout.exerciseNames.join(', ') || 'No exercises'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.xs },
  pressed: { backgroundColor: colors.surfaceAlt },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: 13 },
  exercises: { color: colors.text, fontSize: 14 },
});
