import { SET_TYPES, type SetType } from '@workout/domain';

export interface SetDraft {
  weightKg: number | null;
  reps: number | null;
}

export function parseWeight(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized === '') return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function parseReps(text: string): number | null {
  const trimmed = text.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : null;
}

export function formatInput(value: number | null): string {
  return value === null ? '' : String(value);
}

export function nextSetType(type: SetType): SetType {
  return SET_TYPES[(SET_TYPES.indexOf(type) + 1) % SET_TYPES.length] ?? 'normal';
}

export function setLabels(sets: readonly { type: SetType }[]): string[] {
  let working = 0;
  return sets.map(({ type }) => {
    if (type === 'warmup') return 'W';
    working += 1;
    if (type === 'drop') return 'D';
    if (type === 'failure') return 'F';
    return String(working);
  });
}
