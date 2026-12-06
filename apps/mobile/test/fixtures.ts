import type { SetType } from '@workout/domain';
import type { RepoContext } from '../src/db/context';
import type { Equipment, MuscleGroup } from '../src/db/schema';
import { createExercise } from '../src/features/exercises/exercise-repository';
import {
  addExerciseToWorkout,
  addSet,
  completeSet,
  finishWorkout,
  getWorkoutDetail,
  startWorkout,
  updateSet,
} from '../src/features/workouts/workout-repository';
import type { TestContext } from './test-context';

export interface LoggedEntry {
  exerciseId: string;
  sets: { weightKg: number; reps: number; type?: SetType }[];
}

export function addExercise(
  ctx: RepoContext,
  name: string,
  equipment: Equipment = 'barbell',
  muscleGroup: MuscleGroup = 'other',
): string {
  return createExercise(ctx, { name, equipment, muscleGroup }).id;
}

export function logWorkout(ctx: TestContext, entries: LoggedEntry[]): string {
  const workoutId = startWorkout(ctx);
  for (const entry of entries) {
    const workoutExerciseId = addExerciseToWorkout(ctx, workoutId, entry.exerciseId);
    const firstSetId = getWorkoutDetail(ctx, workoutId)!.exercises.find((exercise) => exercise.id === workoutExerciseId)!.sets[0]!.id;
    entry.sets.forEach((set, index) => {
      const setId = index === 0 ? firstSetId : addSet(ctx, workoutExerciseId);
      updateSet(ctx, setId, { weightKg: set.weightKg, reps: set.reps, type: set.type ?? 'normal' });
      completeSet(ctx, setId);
    });
  }
  ctx.advance(60_000);
  finishWorkout(ctx, workoutId);
  ctx.advance(86_400_000);
  return workoutId;
}

export function blankSets(count: number): { weightKg: number | null; reps: number | null }[] {
  return Array.from({ length: count }, () => ({ weightKg: null, reps: null }));
}
