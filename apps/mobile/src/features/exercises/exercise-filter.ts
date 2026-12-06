import type { Equipment, MuscleGroup } from '../../db/schema';
import type { Exercise, ExerciseFilter } from './exercise-repository';
import { fuzzyScore } from './fuzzy-search';

export interface ExerciseListFilter extends ExerciseFilter {
  excludeIds?: readonly string[];
  muscleGroups?: readonly MuscleGroup[];
  equipments?: readonly Equipment[];
}

export function toggleValue<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export type ExerciseNames = (exercise: Exercise) => readonly string[];

const ownName: ExerciseNames = (exercise) => [exercise.name];

export function filterExercises(exercises: readonly Exercise[], filter: ExerciseListFilter, names: ExerciseNames = ownName): Exercise[] {
  const excluded = new Set(filter.excludeIds);
  const scored: { exercise: Exercise; score: number }[] = [];
  for (const exercise of exercises) {
    if (excluded.has(exercise.id)) continue;
    if (filter.equipment && exercise.equipment !== filter.equipment) continue;
    if (filter.muscleGroup && exercise.muscleGroup !== filter.muscleGroup) continue;
    if (filter.muscleGroups?.length && !filter.muscleGroups.includes(exercise.muscleGroup)) continue;
    if (filter.equipments?.length && !filter.equipments.includes(exercise.equipment)) continue;
    const score = fuzzyScore(filter.search ?? '', names(exercise));
    if (score !== null) scored.push({ exercise, score });
  }
  return scored.sort((a, b) => a.score - b.score).map((entry) => entry.exercise);
}
