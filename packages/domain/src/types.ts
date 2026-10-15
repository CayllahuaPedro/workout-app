export const SET_TYPES = ['normal', 'warmup', 'drop', 'failure'] as const;

export type SetType = (typeof SET_TYPES)[number];

export interface LoggedSet {
  position: number;
  weightKg: number | null;
  reps: number | null;
  type: SetType;
  completedAt: number | null;
}

export interface ExerciseSession {
  workoutId: string;
  startedAt: number;
  finishedAt: number | null;
  sets: LoggedSet[];
}

export interface CountingSet extends LoggedSet {
  weightKg: number;
  reps: number;
  completedAt: number;
}
