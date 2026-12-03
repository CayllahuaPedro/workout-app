import type { Equipment, MuscleGroup } from '../../db/schema';

export interface ExerciseDraft {
  name: string;
  muscleGroup: MuscleGroup | undefined;
  equipment: Equipment;
}

export function emptyDraft(name = ''): ExerciseDraft {
  return { name, muscleGroup: undefined, equipment: 'barbell' };
}

export function resumeDraft(current: ExerciseDraft | undefined, search: string): ExerciseDraft {
  return current ?? emptyDraft(search.trim());
}

export function canSaveDraft(draft: ExerciseDraft): boolean {
  return draft.name.trim() !== '' && draft.muscleGroup !== undefined;
}
