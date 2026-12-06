import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useQuery } from '../../../src/db/use-query';
import { RECORD_LABEL_KEYS } from '../../../src/features/exercises/record-format';
import { getWorkoutSummary } from '../../../src/features/workouts/workout-summary';
import { AppText } from '../../../src/ui/app-text';
import { Button } from '../../../src/ui/button';
import { Card } from '../../../src/ui/card';
import { EmptyState } from '../../../src/ui/empty-state';
import { formatDuration, formatKg } from '../../../src/ui/format';
import { useEntrance } from '../../../src/ui/motion/use-entrance';
import { colors, spacing } from '../../../src/ui/theme';
import { useExerciseName, useT } from '../../../src/i18n/use-language';

export default function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const summary = useQuery((ctx) => getWorkoutSummary(ctx, id), [id]);
  const entrance = useEntrance(false);
  const t = useT();
  const exerciseName = useExerciseName();

  if (!summary) return <EmptyState message={t('workout.notFound')} />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: t('summary.title'), headerBackVisible: false }} />
      <View>
        <AppText variant="label" style={styles.accent}>
          {t('summary.title')}
        </AppText>
        <AppText variant="display">{summary.name}</AppText>
      </View>
      <View style={styles.stats}>
        <Animated.View entering={entrance(0)} style={styles.statSlot}>
          <Stat label={t('summary.duration')} value={formatDuration(summary.durationMs)} />
        </Animated.View>
        <Animated.View entering={entrance(1)} style={styles.statSlot}>
          <Stat label={t('summary.volume')} value={formatKg(summary.totalVolume)} />
        </Animated.View>
        <Animated.View entering={entrance(2)} style={styles.statSlot}>
          <Stat label={t('summary.sets')} value={String(summary.completedSets)} />
        </Animated.View>
      </View>
      <AppText variant="label" style={styles.section}>
        {t('summary.newRecords')}
      </AppText>
      {summary.newRecords.length === 0 ? (
        <AppText variant="muted">{t('summary.noRecords')}</AppText>
      ) : (
        summary.newRecords.map((entry, index) => (
          <Animated.View key={entry.exerciseId} entering={entrance(index + 3)}>
            <Card style={styles.record}>
              <AppText variant="title">🏆 {exerciseName(entry.exerciseName)}</AppText>
              <AppText variant="muted">{entry.kinds.map((kind) => t(RECORD_LABEL_KEYS[kind])).join(' · ')}</AppText>
            </Card>
          </Animated.View>
        ))
      )}
      <Button label={t('common.done')} onPress={() => router.dismissAll()} />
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
  statSlot: { flex: 1 },
  stat: { alignItems: 'center', gap: spacing.xs },
  statValue: { fontSize: 20 },
  section: { marginTop: spacing.md },
  record: { gap: spacing.xs },
});
