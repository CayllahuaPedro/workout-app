import type { RepoContext } from '../src/db/context';
import type { Equipment } from '../src/db/schema';
import { createExercise } from '../src/features/exercises/exercise-repository';

export function addExercise(ctx: RepoContext, name: string, equipment: Equipment = 'barbell'): string {
  return createExercise(ctx, { name, equipment, muscleGroup: 'Test' }).id;
}
