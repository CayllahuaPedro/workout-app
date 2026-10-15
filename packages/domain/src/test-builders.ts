import type { ExerciseSession, LoggedSet } from './types';

export function aSet(overrides: Partial<LoggedSet> = {}): LoggedSet {
  return { position: 0, weightKg: 100, reps: 5, type: 'normal', completedAt: 1, ...overrides };
}

export function aSession(overrides: Partial<ExerciseSession> = {}): ExerciseSession {
  return { workoutId: 'w1', startedAt: 1_000, finishedAt: 2_000, sets: [aSet()], ...overrides };
}
