import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useQuery } from '../../../db/use-query';
import { AppText } from '../../../ui/app-text';
import { colors, spacing } from '../../../ui/theme';
import { getWorkoutDetail } from '../workout-repository';
import { ElapsedTime } from './elapsed-time';
import { useT } from '../../../i18n/use-language';

export function ActiveWorkoutBanner({ workoutId }: { workoutId: string }) {
  const workout = useQuery((ctx) => getWorkoutDetail(ctx, workoutId), [workoutId]);
  const t = useT();
  if (!workout) return null;
  return (
    <Pressable
      onPress={() => router.push(`/workout/${workoutId}`)}
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={t('workout.resume', { name: workout.name })}
    >
      <AppText variant="title" style={styles.name} numberOfLines={1}>
        {workout.name}
      </AppText>
      <ElapsedTime startedAt={workout.startedAt} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.bar,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  pressed: { backgroundColor: colors.surface },
  name: { fontSize: 19 },
});
