import type { ExerciseSession } from '@workout/domain';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../ui/empty-state';
import { formatDate } from '../../../ui/format';
import { colors, fonts, radii, spacing } from '../../../ui/theme';

export function ExerciseSessionList({ sessions }: { sessions: ExerciseSession[] }) {
  return (
    <FlatList
      data={sessions}
      keyExtractor={(session) => session.workoutId}
      contentContainerStyle={styles.content}
      ListEmptyComponent={<EmptyState message="No workouts with this exercise yet." />}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.date}>{formatDate(item.startedAt)}</Text>
          {item.sets
            .filter((set) => set.completedAt !== null)
            .map((set) => (
              <Text key={set.position} style={styles.set}>
                {set.type === 'warmup' ? 'W  ' : ''}
                {set.weightKg ?? 0} kg × {set.reps ?? 0}
              </Text>
            ))}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs },
  date: { color: colors.textMuted, fontFamily: fonts.displaySemi, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase' },
  set: { color: colors.text, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
