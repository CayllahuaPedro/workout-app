import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '../../src/db/use-query';
import { ExerciseThumbnail } from '../../src/features/exercises/components/exercise-thumbnail';
import { getRoutinePreview, type RoutinePreviewExercise } from '../../src/features/routines/routine-repository';
import { beginWorkout } from '../../src/features/workouts/begin-workout';
import { useExerciseName, useLanguageSettings, useT } from '../../src/i18n/use-language';
import { AppText } from '../../src/ui/app-text';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { formatDate } from '../../src/ui/format';
import { Tappable } from '../../src/ui/tappable';
import { colors, spacing } from '../../src/ui/theme';

export default function TemplateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const routine = useQuery((ctx) => getRoutinePreview(ctx, id), [id]);
  const t = useT();
  const exerciseName = useExerciseName();
  const { appLanguage } = useLanguageSettings();
  const insets = useSafeAreaInsets();

  if (!routine) return <EmptyState message={t('routines.notFound')} />;

  const routineId = routine.id;

  function start() {
    beginWorkout(t, routineId, (workoutId) => router.replace(`/workout/${workoutId}`));
  }

  function renderExercise(exercise: RoutinePreviewExercise) {
    const name = exerciseName(exercise.name);
    return (
      <Tappable
        key={exercise.exerciseId}
        style={styles.exercise}
        pressedScale={1}
        onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
        accessibilityRole="button"
      >
        <ExerciseThumbnail exercise={exercise} size={48} label={name} />
        <View style={styles.exerciseText}>
          <AppText style={styles.exerciseName} numberOfLines={1}>
            {`${exercise.targetSets} × ${name}`}
          </AppText>
          <AppText variant="muted">{t(`muscle.${exercise.muscleGroup}`)}</AppText>
        </View>
        <Ionicons name="help" size={24} color={colors.textMuted} />
      </Tappable>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: '',
          headerStyle: { backgroundColor: colors.background },
          headerRight: () => (
            <Tappable
              haptic="press"
              hitSlop={12}
              onPress={() => router.push(`/routine/${routineId}`)}
              accessibilityRole="button"
              accessibilityLabel={t('routines.edit')}
            >
              <Ionicons name="ellipsis-vertical" size={22} color={colors.text} />
            </Tappable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="display" style={styles.title}>
          {routine.name}
        </AppText>
        <AppText variant="muted" style={styles.lastPerformed}>
          {routine.lastPerformedAt === null
            ? t('routines.notDoneYet')
            : t('template.lastPerformed', { date: formatDate(routine.lastPerformedAt, appLanguage) })}
        </AppText>
        {routine.exercises.length === 0 && <EmptyState message={t('routines.noExercises')} />}
        {routine.exercises.map(renderExercise)}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button label={t('template.startWorkout')} onPress={start} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xs },
  title: { fontSize: 34, lineHeight: 40 },
  lastPerformed: { fontSize: 16, marginTop: spacing.sm, marginBottom: spacing.lg },
  exercise: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
  exerciseText: { flex: 1, gap: 2 },
  exerciseName: { fontSize: 17, fontWeight: '600' },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
