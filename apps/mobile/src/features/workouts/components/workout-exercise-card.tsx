import type { PreviousSet } from '@workout/domain';
import { router } from 'expo-router';
import type { PanGesture } from 'react-native-gesture-handler';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { columnHeaderStyle, ExerciseSetsCard } from '../../../ui/exercise-sets-card';
import { fadeOut, layoutSpring } from '../../../ui/motion/presets';
import { useEntrance } from '../../../ui/motion/use-entrance';
import { setLabels, type SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutExerciseDetail } from '../workout-repository';
import { columnStyles, SetRowView } from './set-row-view';
import { useExerciseName, useT } from '../../../i18n/use-language';

interface WorkoutExerciseCardProps {
  exerciseIndex: number;
  exercise: WorkoutExerciseDetail;
  previous: PreviousSet[];
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(): void;
  onRemoveSet(setId: string): void;
  onRemove(): void;
  reorderGesture: PanGesture;
}

export function WorkoutExerciseCard({
  exerciseIndex,
  exercise,
  previous,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onRemove,
  reorderGesture,
}: WorkoutExerciseCardProps) {
  const labels = setLabels(exercise.sets);
  const entrance = useEntrance(true);
  const t = useT();
  const exerciseName = useExerciseName();

  return (
    <ExerciseSetsCard
      name={exerciseName(exercise.exerciseName)}
      onAddSet={onAddSet}
      onRemove={onRemove}
      onOpen={() => router.push(`/exercise/${exercise.exerciseId}`)}
      reorderGesture={reorderGesture}
      columns={
        <View style={columnStyles.row}>
          <Text style={[columnStyles.set, columnHeaderStyle]}>{t('workout.columnSet')}</Text>
          <Text style={[columnStyles.previous, columnHeaderStyle]}>{t('workout.columnPrevious')}</Text>
          <Text style={[columnStyles.input, columnHeaderStyle]}>{t('workout.columnKg')}</Text>
          <Text style={[columnStyles.input, columnHeaderStyle]}>{t('workout.columnReps')}</Text>
          <View style={columnStyles.check} />
        </View>
      }
    >
      {exercise.sets.map((set, index) => (
        <Animated.View key={set.id} entering={entrance(index)} exiting={fadeOut} layout={layoutSpring}>
          <SetRowView
            order={[exerciseIndex, index]}
            label={labels[index] ?? ''}
            set={set}
            previous={previous[index]}
            onChange={(patch) => onUpdateSet(set.id, patch)}
            onToggle={(draft) => onToggleSet(set, draft, previous[index])}
            onRemove={() => onRemoveSet(set.id)}
          />
        </Animated.View>
      ))}
    </ExerciseSetsCard>
  );
}
