import type { RoutineSummary } from './routine-repository';

export function routineSummaryLine(
  exercises: RoutineSummary['exercises'],
  emptyText: string,
  displayName: (name: string) => string = (name) => name,
): string {
  if (exercises.length === 0) return emptyText;
  return exercises.map((exercise) => `${exercise.targetSets} x ${displayName(exercise.name)}`).join(', ');
}
