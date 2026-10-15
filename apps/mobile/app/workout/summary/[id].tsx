import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '../../../src/db/use-query';
import { RECORD_LABELS } from '../../../src/features/exercises/record-format';
import { getWorkoutSummary } from '../../../src/features/workouts/workout-summary';
import { Button } from '../../../src/ui/button';
import { EmptyState } from '../../../src/ui/empty-state';
import { formatDuration, formatKg } from '../../../src/ui/format';
import { colors, spacing } from '../../../src/ui/theme';

export default function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const summary = useQuery((ctx) => getWorkoutSummary(ctx, id), [id]);

  if (!summary) return <EmptyState message="Workout not found." />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Workout complete', headerBackVisible: false }} />
      <Text style={styles.name}>{summary.name}</Text>
      <View style={styles.stats}>
        <Stat label="Duration" value={formatDuration(summary.durationMs)} />
        <Stat label="Volume" value={formatKg(summary.totalVolume)} />
        <Stat label="Sets" value={String(summary.completedSets)} />
      </View>
      <Text style={styles.section}>New records</Text>
      {summary.newRecords.length === 0 ? (
        <Text style={styles.muted}>No new records this time. Keep going.</Text>
      ) : (
        summary.newRecords.map((entry) => (
          <View key={entry.exerciseId} style={styles.record}>
            <Text style={styles.recordName}>🏆 {entry.exerciseName}</Text>
            <Text style={styles.muted}>{entry.kinds.map((kind) => RECORD_LABELS[kind]).join(' · ')}</Text>
          </View>
        ))
      )}
      <Button label="Done" onPress={() => router.dismissAll()} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  name: { color: colors.text, fontSize: 24, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 18, fontWeight: '700' },
  section: { color: colors.textMuted, fontSize: 13, fontWeight: '600', textTransform: 'uppercase', marginTop: spacing.md },
  record: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  recordName: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.textMuted },
});
