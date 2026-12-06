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
import { useExerciseName, useT } from '../../src/i18n/use-language';

type Tab = 'records' | 'charts' | 'history';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useQuery((ctx) => getExercise(ctx, id), [id]);
  const sessions = useQuery((ctx) => getExerciseSessions(ctx, id), [id]);
  const t = useT();
  const exerciseName = useExerciseName();
  const [tab, setTab] = useState<Tab>('records');
  const tabs: readonly { value: Tab; label: string }[] = [
    { value: 'records', label: t('exercises.tabRecords') },
    { value: 'charts', label: t('exercises.tabCharts') },
    { value: 'history', label: t('exercises.tabHistory') },
  ];
  const records = useMemo(() => computeExerciseRecords(sessions), [sessions]);
  const finishedNewestFirst = useMemo(
    () => sessions.filter((session) => session.finishedAt !== null).sort((a, b) => b.startedAt - a.startedAt),
    [sessions],
  );

  if (!exercise) return <EmptyState message={t('exercises.notFound')} />;
  const image = getExerciseImage(exercise.imageKey);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: exerciseName(exercise.name) }} />
      {image && <Image source={image} style={styles.image} resizeMode="contain" accessibilityLabel={exerciseName(exercise.name)} />}
      <SegmentedControl<Tab> options={tabs} value={tab} onChange={setTab} />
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
