import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useQuery } from '../../src/db/use-query';
import { WorkoutHistoryCard } from '../../src/features/workouts/components/workout-history-card';
import { listFinishedWorkouts } from '../../src/features/workouts/workout-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { useEntrance } from '../../src/ui/motion/use-entrance';
import { spacing } from '../../src/ui/theme';
import { useT } from '../../src/i18n/use-language';

export default function HistoryScreen() {
  const workouts = useQuery(listFinishedWorkouts, []);
  const entrance = useEntrance(false);
  const t = useT();

  return (
    <FlatList
      data={workouts}
      keyExtractor={(workout) => workout.id}
      contentContainerStyle={styles.content}
      renderItem={({ item, index }) => (
        <Animated.View entering={entrance(index)}>
          <WorkoutHistoryCard workout={item} onPress={() => router.push(`/workout/${item.id}`)} />
        </Animated.View>
      )}
      ListEmptyComponent={<EmptyState message={t('history.empty')} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
});
