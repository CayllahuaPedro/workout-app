import type { PreviousSet } from '@workout/domain';
import type { ReactNode } from 'react';
import type { PanGesture } from 'react-native-gesture-handler';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button } from '../../../ui/button';
import { KeypadScrollView } from '../../../ui/keypad/keypad-scroll-view';
import { fadeOut, layoutSpring } from '../../../ui/motion/presets';
import { useEntrance } from '../../../ui/motion/use-entrance';
import { spacing } from '../../../ui/theme';
import type { SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutDetail, WorkoutExerciseDetail } from '../workout-repository';
import { WorkoutExerciseCard } from './workout-exercise-card';
import { useT } from '../../../i18n/use-language';

interface WorkoutEditorProps {
  workout: WorkoutDetail;
  previousByExercise: Map<string, PreviousSet[]>;
  defaultRestSeconds: number;
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(exercise: WorkoutExerciseDetail, set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(workoutExerciseId: string): void;
  onRemoveSet(setId: string): void;
  onRemoveExercise(workoutExerciseId: string): void;
  onAddExercise(): void;
  reorderGesture(id: string): PanGesture;
  scrollEnabled: boolean;
  header?: ReactNode;
  footer: ReactNode;
}

export function WorkoutEditor({
  workout,
  previousByExercise,
  defaultRestSeconds,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onRemoveExercise,
  onAddExercise,
  reorderGesture,
  scrollEnabled,
  header,
  footer,
}: WorkoutEditorProps) {
  const entrance = useEntrance(true);
  const t = useT();
  return (
    <KeypadScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" scrollEnabled={scrollEnabled}>
      {header}
      {workout.exercises.map((exercise, index) => (
        <Animated.View key={exercise.id} entering={entrance(index)} exiting={fadeOut} layout={layoutSpring}>
          <WorkoutExerciseCard
            exerciseIndex={index}
            exercise={exercise}
            previous={previousByExercise.get(exercise.exerciseId) ?? []}
            restSeconds={exercise.restSeconds ?? defaultRestSeconds}
            onUpdateSet={onUpdateSet}
            onToggleSet={(set, draft, previous) => onToggleSet(exercise, set, draft, previous)}
            onAddSet={() => onAddSet(exercise.id)}
            onRemoveSet={onRemoveSet}
            onRemove={() => onRemoveExercise(exercise.id)}
            reorderGesture={reorderGesture(exercise.id)}
          />
        </Animated.View>
      ))}
      <Animated.View layout={layoutSpring}>
        <Button label={t('workout.addExercise')} variant="secondary" onPress={onAddExercise} />
      </Animated.View>
      <Animated.View layout={layoutSpring} style={styles.footer}>
        {footer}
      </Animated.View>
    </KeypadScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: 120 },
  footer: { gap: spacing.xs },
});
