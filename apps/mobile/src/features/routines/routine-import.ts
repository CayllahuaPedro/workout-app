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

export function buildImportedRoutines(
  routines: readonly ImportedRoutine[],
  library: readonly { id: string; name: string }[],
): { routines: SaveRoutineInput[]; missing: string[] } {
  const idByName = new Map(library.map((exercise) => [exercise.name.toLowerCase(), exercise.id]));
  const missing = new Set<string>();
  const built = routines.map((routine) => ({
    name: routine.name,
    notes: null,
    exercises: routine.items.flatMap((item) => {
      const exerciseId = idByName.get(item.exercise.toLowerCase());
      if (!exerciseId) {
        missing.add(item.exercise);
        return [];
      }
      return [{ exerciseId, restSeconds: item.restSeconds, sets: Array.from({ length: item.sets }, () => ({ weightKg: null, reps: item.reps })) }];
    }),
  }));
  return { routines: built, missing: [...missing] };
}
