import { fuzzyScore, normalizeSearch } from '../exercises/fuzzy-search';
import type { SaveRoutineInput } from './routine-repository';

export interface ImportedItem {
  exercise: string;
  sets: number;
  reps: number;
  restSeconds: number | null;
}

export interface ImportedRoutine {
  name: string;
  items: ImportedItem[];
}

const ITEM_LINE = /^(.+?)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*(?:\|\s*(\d+)\s*)?$/;

export function parseRoutineImport(text: string): { routines: ImportedRoutine[]; errors: string[] } {
  const routines: ImportedRoutine[] = [];
  const errors: string[] = [];
  text.split('\n').forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('#')) {
      routines.push({ name: line.replace(/^#+\s*/, ''), items: [] });
      return;
    }
    const match = ITEM_LINE.exec(line);
    const current = routines.at(-1);
    if (!match || !current) {
      errors.push(`Line ${index + 1}: ${line}`);
      return;
    }
    current.items.push({
      exercise: match[1]!,
      sets: Number(match[2]),
      reps: Number(match[3]),
      restSeconds: match[4] ? Number(match[4]) : null,
    });
  });
  return { routines, errors };
}

const MAX_FUZZY_SCORE = 3;

export interface MatchCandidate {
  id: string;
  names: readonly string[];
}

export function importKey(name: string): string {
  return normalizeSearch(name);
}

export function importedExerciseNames(routines: readonly ImportedRoutine[]): string[] {
  const byKey = new Map<string, string>();
  for (const routine of routines) {
    for (const item of routine.items) if (!byKey.has(importKey(item.exercise))) byKey.set(importKey(item.exercise), item.exercise);
  }
  return [...byKey.values()];
}

export function suggestExerciseMatch(name: string, library: readonly MatchCandidate[]): string | null {
  const key = importKey(name);
  const exact = library.find((exercise) => exercise.names.some((candidate) => importKey(candidate) === key));
  if (exact) return exact.id;

  let best: { id: string; score: number; extra: number } | null = null;
  for (const exercise of library) {
    const score = fuzzyScore(name, exercise.names);
    if (score === null || score > MAX_FUZZY_SCORE) continue;
    const extra = Math.min(...exercise.names.map((candidate) => Math.abs(importKey(candidate).length - key.length)));
    if (!best || score < best.score || (score === best.score && extra < best.extra)) best = { id: exercise.id, score, extra };
  }
  return best?.id ?? null;
}

export function buildImportedRoutines(routines: readonly ImportedRoutine[], exerciseIds: ReadonlyMap<string, string>): SaveRoutineInput[] {
  return routines.map((routine) => ({
    name: routine.name,
    notes: null,
    exercises: routine.items.map((item) => {
      const exerciseId = exerciseIds.get(importKey(item.exercise));
      if (!exerciseId) throw new Error(`No exercise chosen for ${item.exercise}`);
      return { exerciseId, restSeconds: item.restSeconds, sets: Array.from({ length: item.sets }, () => ({ weightKg: null, reps: item.reps })) };
    }),
  }));
}
