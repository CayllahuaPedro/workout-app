import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { RoutineCard } from '../../src/features/routines/components/routine-card';
import { listRoutines } from '../../src/features/routines/routine-repository';
import { getActiveWorkoutId, startWorkout } from '../../src/features/workouts/workout-repository';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { colors, spacing } from '../../src/ui/theme';

export default function TrainScreen() {
  const activeWorkoutId = useQuery(getActiveWorkoutId, []);
  const routines = useQuery(listRoutines, []);

  function start(routineId?: string) {
    const id = attemptMutation((ctx) => startWorkout(ctx, { routineId }));
    if (id) router.push(`/workout/${id}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {activeWorkoutId ? (
        <Button label="Resume workout" onPress={() => router.push(`/workout/${activeWorkoutId}`)} />
      ) : (
        <Button label="Start empty workout" onPress={() => start()} />
      )}
      <View style={styles.header}>
        <Text style={styles.title}>Routines</Text>
        <Button label="New" variant="secondary" onPress={() => router.push('/routine/new')} />
      </View>
      {routines.length === 0 && <EmptyState message="No routines yet." />}
      {routines.map((routine) => (
        <RoutineCard
          key={routine.id}
          routine={routine}
          startDisabled={Boolean(activeWorkoutId)}
          onStart={() => start(routine.id)}
          onEdit={() => router.push(`/routine/${routine.id}`)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
});
