import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '../../../src/db/use-query';
import { RECORD_LABELS } from '../../../src/features/exercises/record-format';
import { getWorkoutSummary } from '../../../src/features/workouts/workout-summary';
import { AppText } from '../../../src/ui/app-text';
import { Button } from '../../../src/ui/button';
import { Card } from '../../../src/ui/card';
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
      <View>
        <AppText variant="label" style={styles.accent}>
          Workout complete
        </AppText>
        <AppText variant="display">{summary.name}</AppText>
      </View>
      <View style={styles.stats}>
        <Stat label="Duration" value={formatDuration(summary.durationMs)} />
        <Stat label="Volume" value={formatKg(summary.totalVolume)} />
        <Stat label="Sets" value={String(summary.completedSets)} />
      </View>
      <AppText variant="label" style={styles.section}>
        New records
      </AppText>
      {summary.newRecords.length === 0 ? (
        <AppText variant="muted">No new records this time. Keep going.</AppText>
      ) : (
        summary.newRecords.map((entry) => (
          <Card key={entry.exerciseId} style={styles.record}>
            <AppText variant="title">🏆 {entry.exerciseName}</AppText>
            <AppText variant="muted">{entry.kinds.map((kind) => RECORD_LABELS[kind]).join(' · ')}</AppText>
          </Card>
        ))
      )}
      <Button label="Done" onPress={() => router.dismissAll()} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.stat}>
      <AppText variant="number" style={styles.statValue}>
        {value}
      </AppText>
      <AppText variant="label">{label}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  accent: { color: colors.accent },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, alignItems: 'center', gap: spacing.xs },
  statValue: { fontSize: 20 },
  section: { marginTop: spacing.md },
  record: { gap: spacing.xs },
});
