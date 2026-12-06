import type { ExerciseSession } from '@workout/domain';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../ui/empty-state';
import { formatDate } from '../../../ui/format';
import { colors, radii, spacing } from '../../../ui/theme';
import { useLanguageSettings, useT } from '../../../i18n/use-language';

export function ExerciseSessionList({ sessions }: { sessions: ExerciseSession[] }) {
  const t = useT();
  const { appLanguage } = useLanguageSettings();
  return (
    <FlatList
      data={sessions}
      keyExtractor={(session) => session.workoutId}
      contentContainerStyle={styles.content}
      ListEmptyComponent={<EmptyState message={t('exercises.noSessions')} />}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.date}>{formatDate(item.startedAt, appLanguage)}</Text>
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
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs },
  date: { color: colors.textMuted, fontWeight: '600', fontSize: 12 },
  set: { color: colors.text, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
