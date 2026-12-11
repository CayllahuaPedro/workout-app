import type { PreviousSet } from '@workout/domain';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery, useQueryByDeps } from '../../src/db/use-query';
import { ExercisePickerModal } from '../../src/features/exercises/components/exercise-picker-modal';
import { getPreviousSets } from '../../src/features/exercises/exercise-history';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { useRestTimer } from '../../src/features/rest-timer/use-rest-timer';
import { getDefaultRestSeconds } from '../../src/features/settings/settings-repository';
import { ElapsedTime } from '../../src/features/workouts/components/elapsed-time';
import { RestTimerBar } from '../../src/features/workouts/components/rest-timer-bar';
import { WorkoutEditor } from '../../src/features/workouts/components/workout-editor';
import { needsRemovalConfirmation } from '../../src/features/workouts/exercise-removal';
import type { SetDraft } from '../../src/features/workouts/set-input';
import {
  addExerciseToWorkout,
  addSet,
  checkSet,
  deleteWorkout,
  finishWorkout,
  getWorkoutDetail,
  removeSet,
  removeWorkoutExercise,
  reorderWorkoutExercises,
  uncompleteSet,
  updateSet,
  type SetRow,
  type WorkoutExerciseDetail,
} from '../../src/features/workouts/workout-repository';
import { AppText } from '../../src/ui/app-text';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { haptics } from '../../src/ui/haptics';
import { ReorderOverlay } from '../../src/ui/drag-reorder/reorder-overlay';
import { useDragReorder } from '../../src/ui/drag-reorder/use-drag-reorder';
import { showError } from '../../src/ui/show-error';
import { showDialog } from '../../src/ui/dialog/dialog-store';
import { useExerciseName, useT } from '../../src/i18n/use-language';

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useQuery((ctx) => getWorkoutDetail(ctx, id), [id]);
  const defaultRestSeconds = useQuery(getDefaultRestSeconds, []);
  const [pickerOpen, setPickerOpen] = useState(false);
  const exercises = useQuery((ctx) => (pickerOpen ? listExercises(ctx) : []), [pickerOpen]);
  const exerciseIdsKey = workout?.exercises.map((exercise) => exercise.exerciseId).join(',') ?? '';
  const previousByExercise = useQueryByDeps(
    (ctx) =>
      new Map<string, PreviousSet[]>(
        (workout?.exercises ?? []).map((exercise) => [
          exercise.exerciseId,
          getPreviousSets(ctx, exercise.exerciseId, { workoutId: workout!.id, startedAt: workout!.startedAt }),
        ]),
      ),
    [workout?.id, exerciseIdsKey],
  );
  const restTimer = useRestTimer();
  const t = useT();
  const exerciseName = useExerciseName();
  const reorder = useDragReorder(
    (workout?.exercises ?? []).map((exercise) => ({ id: exercise.id, name: exerciseName(exercise.exerciseName) })),
    (orderedIds) => {
      if (workout) attemptMutation((ctx) => reorderWorkoutExercises(ctx, workout.id, orderedIds));
    },
  );

  if (!workout) return <EmptyState message={t('workout.notFound')} />;

  const workoutId = workout.id;
  const isActive = workout.finishedAt === null;

  function toggleSet(exercise: WorkoutExerciseDetail, set: SetRow, draft: SetDraft, previous: PreviousSet | undefined) {
    if (set.completedAt !== null) {
      haptics.tick();
      attemptMutation((ctx) => uncompleteSet(ctx, set.id));
      return;
    }
    const completed = attemptMutation((ctx) => checkSet(ctx, set.id, draft, previous));
    if (completed === false) {
      haptics.reject();
      showError(new Error(t('workout.enterReps')));
    }
    if (completed) haptics.confirm();
    if (completed && isActive) void restTimer.start(exercise.restSeconds ?? defaultRestSeconds);
  }

  function removeExercise(workoutExerciseId: string) {
    const exercise = workout?.exercises.find((item) => item.id === workoutExerciseId);
    const remove = () => attemptMutation((ctx) => removeWorkoutExercise(ctx, workoutExerciseId));
    if (!exercise || !needsRemovalConfirmation(exercise)) {
      remove();
      return;
    }
    showDialog(t('workout.removeTitle', { name: exerciseName(exercise.exerciseName) }), t('workout.removeMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.remove'), style: 'destructive', onPress: remove },
    ]);
  }

  function finish() {
    showDialog(t('workout.finishTitle'), t('workout.finishMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('workout.finish'),
        onPress: () => {
          attemptMutation((ctx) => finishWorkout(ctx, workoutId));
          haptics.confirm();
          void restTimer.skip();
          router.replace(`/workout/summary/${workoutId}`);
        },
      },
    ]);
  }

  function remove(title: string) {
    showDialog(title, t('workout.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          router.back();
          attemptMutation((ctx) => deleteWorkout(ctx, workoutId));
          if (isActive) void restTimer.skip();
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <Stack.Screen
        options={{
          title: isActive ? '' : workout.name,
          headerTitleAlign: 'center',
          headerTitle: isActive ? () => <ElapsedTime startedAt={workout.startedAt} /> : undefined,
          headerRight: isActive ? () => <Button label={t('workout.finish')} variant="secondary" onPress={finish} /> : undefined,
        }}
      />
      <Animated.View style={[styles.container, reorder.contentStyle]}>
        <WorkoutEditor
          reorderGesture={reorder.gesture}
          scrollEnabled={!reorder.dragging}
          workout={workout}
          previousByExercise={previousByExercise}
          onUpdateSet={(setId, patch) => attemptMutation((ctx) => updateSet(ctx, setId, patch))}
          onToggleSet={toggleSet}
          onAddSet={(workoutExerciseId) => attemptMutation((ctx) => addSet(ctx, workoutExerciseId))}
          onRemoveSet={(setId) => attemptMutation((ctx) => removeSet(ctx, setId))}
          onRemoveExercise={removeExercise}
          onAddExercise={() => setPickerOpen(true)}
          header={isActive ? <AppText variant="display">{workout.name}</AppText> : undefined}
          footer={
            isActive ? (
              <Button label={t('workout.discard')} variant="danger" onPress={() => remove(t('workout.discardTitle'))} />
            ) : (
              <Button label={t('workout.delete')} variant="danger" onPress={() => remove(t('workout.deleteTitle'))} />
            )
          }
        />
      </Animated.View>
      <ReorderOverlay {...reorder.overlay} />
      {isActive && restTimer.timer && (
        <RestTimerBar timer={restTimer.timer} remainingSeconds={restTimer.remaining} onAdjust={restTimer.adjust} onSkip={restTimer.skip} />
      )}
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={workout.exercises.map((exercise) => exercise.exerciseId)}
        onPick={(exerciseId) => {
          attemptMutation((ctx) => addExerciseToWorkout(ctx, workout.id, exerciseId));
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
