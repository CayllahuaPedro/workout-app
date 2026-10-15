import type { PreviousSet } from '@workout/domain';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { spacing } from '../../../ui/theme';
import type { SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutDetail, WorkoutExerciseDetail } from '../workout-repository';
import { WorkoutExerciseCard } from './workout-exercise-card';

interface WorkoutEditorProps {
  workout: WorkoutDetail;
  previousByExercise: Map<string, PreviousSet[]>;
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(exercise: WorkoutExerciseDetail, set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(workoutExerciseId: string): void;
  onRemoveSet(setId: string): void;
  onRemoveExercise(workoutExerciseId: string): void;
  onAddExercise(): void;
  footer: ReactNode;
}

export function WorkoutEditor({
  workout,
  previousByExercise,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onRemoveExercise,
  onAddExercise,
  footer,
}: WorkoutEditorProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {workout.exercises.map((exercise) => (
        <WorkoutExerciseCard
          key={exercise.id}
          exercise={exercise}
          previous={previousByExercise.get(exercise.exerciseId) ?? []}
          onUpdateSet={onUpdateSet}
          onToggleSet={(set, draft, previous) => onToggleSet(exercise, set, draft, previous)}
          onAddSet={() => onAddSet(exercise.id)}
          onRemoveSet={onRemoveSet}
          onRemove={() => onRemoveExercise(exercise.id)}
        />
      ))}
      <Button label="Add exercise" variant="secondary" onPress={onAddExercise} />
      <View style={styles.footer}>{footer}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: 120 },
  footer: { flexDirection: 'row', gap: spacing.md },
});
