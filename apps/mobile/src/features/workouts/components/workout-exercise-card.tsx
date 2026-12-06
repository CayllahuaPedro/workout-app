import type { PreviousSet } from '@workout/domain';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { columnHeaderStyle, ExerciseSetsCard } from '../../../ui/exercise-sets-card';
import { fadeOut, layoutSpring } from '../../../ui/motion/presets';
import { useEntrance } from '../../../ui/motion/use-entrance';
import { setLabels, type SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutExerciseDetail } from '../workout-repository';
import { columnStyles, SetRowView } from './set-row-view';

interface WorkoutExerciseCardProps {
  exerciseIndex: number;
  exercise: WorkoutExerciseDetail;
  previous: PreviousSet[];
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(): void;
  onRemoveSet(setId: string): void;
  onRemove(): void;
  onStartReorder(): void;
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
  onStartReorder,
}: WorkoutExerciseCardProps) {
  const labels = setLabels(exercise.sets);
  const entrance = useEntrance(true);

  return (
    <ExerciseSetsCard
      name={exercise.exerciseName}
      onAddSet={onAddSet}
      onRemove={onRemove}
      onStartReorder={onStartReorder}
      columns={
        <View style={columnStyles.row}>
          <Text style={[columnStyles.set, columnHeaderStyle]}>SET</Text>
          <Text style={[columnStyles.previous, columnHeaderStyle]}>PREVIOUS</Text>
          <Text style={[columnStyles.input, columnHeaderStyle]}>KG</Text>
          <Text style={[columnStyles.input, columnHeaderStyle]}>REPS</Text>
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
