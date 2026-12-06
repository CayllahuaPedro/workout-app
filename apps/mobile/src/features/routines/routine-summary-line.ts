import type { RoutineSummary } from './routine-repository';

export function routineSummaryLine(exercises: RoutineSummary['exercises']): string {
  if (exercises.length === 0) return 'No exercises yet';
  return exercises.map((exercise) => `${exercise.targetSets} x ${exercise.name}`).join(', ');
}
