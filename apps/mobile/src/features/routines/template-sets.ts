import type { RoutineSetInput } from './routine-repository';

export function appendTemplateSet(sets: RoutineSetInput[]): RoutineSetInput[] {
  const last = sets.at(-1);
  return [...sets, last ? { ...last } : { weightKg: null, reps: null }];
}
