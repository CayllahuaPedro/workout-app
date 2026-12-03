import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { RoutineCard } from '../../src/features/routines/components/routine-card';
import { listRoutines } from '../../src/features/routines/routine-repository';
import { getActiveWorkoutId, startWorkout } from '../../src/features/workouts/workout-repository';
import { AppText } from '../../src/ui/app-text';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { fadeOut, layoutSpring } from '../../src/ui/motion/presets';
import { useEntrance } from '../../src/ui/motion/use-entrance';
import { colors, spacing } from '../../src/ui/theme';

const WEEKDAY = new Intl.DateTimeFormat('en-US', { weekday: 'long' });

export default function TrainScreen() {
  const activeWorkoutId = useQuery(getActiveWorkoutId, []);
  const routines = useQuery(listRoutines, []);
  const entrance = useEntrance(true);

  function start(routineId?: string) {
    const id = attemptMutation((ctx) => startWorkout(ctx, { routineId }));
    if (id) router.push(`/workout/${id}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View>
        <AppText variant="label" style={styles.weekday}>
          {WEEKDAY.format(new Date())}
        </AppText>
        <AppText variant="display">Let's train</AppText>
      </View>
      {activeWorkoutId ? (
        <Button label="Resume workout" onPress={() => router.push(`/workout/${activeWorkoutId}`)} />
      ) : (
        <Button label="Start empty workout" onPress={() => start()} />
      )}
      <View style={styles.header}>
        <AppText variant="title">Routines</AppText>
        <Button label="New" variant="secondary" onPress={() => router.push('/routine/new')} />
      </View>
      {routines.length === 0 && <EmptyState message="No routines yet." />}
      {routines.map((routine, index) => (
        <Animated.View key={routine.id} entering={entrance(index)} exiting={fadeOut} layout={layoutSpring}>
          <RoutineCard
            routine={routine}
            startDisabled={Boolean(activeWorkoutId)}
            onStart={() => start(routine.id)}
            onEdit={() => router.push(`/routine/${routine.id}`)}
          />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  weekday: { color: colors.accent },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
});
