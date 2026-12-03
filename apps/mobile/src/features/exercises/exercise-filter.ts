import type { Exercise, ExerciseFilter } from './exercise-repository';

export interface ExerciseListFilter extends ExerciseFilter {
  excludeIds?: readonly string[];
}

export function filterExercises(exercises: readonly Exercise[], filter: ExerciseListFilter): Exercise[] {
  const query = filter.search?.trim().toLowerCase() ?? '';
  const excluded = new Set(filter.excludeIds);
  return exercises.filter(
    (exercise) =>
      !excluded.has(exercise.id) &&
      (!filter.equipment || exercise.equipment === filter.equipment) &&
      (!filter.muscleGroup || exercise.muscleGroup === filter.muscleGroup) &&
      exercise.name.toLowerCase().includes(query),
  );
}
