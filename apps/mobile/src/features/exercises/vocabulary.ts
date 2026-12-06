import { MUSCLE_GROUPS, type Equipment, type MuscleGroup } from '../../db/schema';

const DATASET_EQUIPMENT: Readonly<Record<string, Equipment>> = {
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  machine: 'machine',
  cable: 'cable',
  'body only': 'bodyweight',
  'e-z curl bar': 'barbell',
  kettlebells: 'other',
  bands: 'other',
  'medicine ball': 'other',
  'exercise ball': 'other',
  other: 'other',
};

const DATASET_MUSCLE_ALIASES: Readonly<Record<string, MuscleGroup>> = {
  lats: 'back',
  'middle back': 'back',
  'lower back': 'back',
  traps: 'back',
  quadriceps: 'quads',
  abdominals: 'core',
  abductors: 'glutes',
  adductors: 'glutes',
};

const FREE_TEXT_ALIASES: Readonly<Record<string, MuscleGroup>> = {
  legs: 'quads',
  abs: 'core',
};

function isMuscleGroup(value: string): value is MuscleGroup {
  return (MUSCLE_GROUPS as readonly string[]).includes(value);
}

export function mapDatasetEquipment(value: string | null): Equipment | null {
  return value === null ? null : (DATASET_EQUIPMENT[value] ?? null);
}

export function mapDatasetMuscle(value: string): MuscleGroup | null {
  if (DATASET_MUSCLE_ALIASES[value]) return DATASET_MUSCLE_ALIASES[value];
  return isMuscleGroup(value) && value !== 'other' ? value : null;
}

export function normalizeMuscleGroup(text: string): MuscleGroup {
  const value = text.trim().toLowerCase();
  if (isMuscleGroup(value)) return value;
  return mapDatasetMuscle(value) ?? FREE_TEXT_ALIASES[value] ?? 'other';
}

export function formatMuscleGroup(group: MuscleGroup): string {
  return group.charAt(0).toUpperCase() + group.slice(1);
}

export function formatEquipment(equipment: Equipment): string {
  return equipment.charAt(0).toUpperCase() + equipment.slice(1);
}
