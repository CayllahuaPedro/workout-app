import { computeExerciseRecords } from '@workout/domain';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useQuery } from '../../src/db/use-query';
import { getExerciseImage } from '../../src/features/exercises/catalog/exercise-images';
import { ExerciseCharts } from '../../src/features/exercises/components/exercise-charts';
import { ExerciseRecordsView } from '../../src/features/exercises/components/exercise-records-view';
import { ExerciseSessionList } from '../../src/features/exercises/components/exercise-session-list';
import { getExerciseSessions } from '../../src/features/exercises/exercise-history';
import { getExercise } from '../../src/features/exercises/exercise-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { SegmentedControl } from '../../src/ui/segmented-control';
import { radii, spacing } from '../../src/ui/theme';

type Tab = 'records' | 'charts' | 'history';

const TABS: readonly { value: Tab; label: string }[] = [
  { value: 'records', label: 'Records' },
  { value: 'charts', label: 'Charts' },
  { value: 'history', label: 'History' },
];

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useQuery((ctx) => getExercise(ctx, id), [id]);
  const sessions = useQuery((ctx) => getExerciseSessions(ctx, id), [id]);
  const [tab, setTab] = useState<Tab>('records');
  const records = useMemo(() => computeExerciseRecords(sessions), [sessions]);
  const finishedNewestFirst = useMemo(
    () => sessions.filter((session) => session.finishedAt !== null).sort((a, b) => b.startedAt - a.startedAt),
    [sessions],
  );

  if (!exercise) return <EmptyState message="Exercise not found." />;
  const image = getExerciseImage(exercise.imageKey);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: exercise.name }} />
      {image && <Image source={image} style={styles.image} resizeMode="contain" accessibilityLabel={exercise.name} />}
      <SegmentedControl<Tab> options={TABS} value={tab} onChange={setTab} />
      {tab === 'records' && <ExerciseRecordsView records={records} />}
      {tab === 'charts' && <ExerciseCharts sessions={sessions} />}
      {tab === 'history' && <ExerciseSessionList sessions={finishedNewestFirst} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  image: { width: '100%', height: 220, borderRadius: radii.lg, backgroundColor: '#ffffff' },
});
