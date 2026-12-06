import type { LoggedSet } from '@workout/domain';
import { describe, expect, it } from 'vitest';
import { bestSet, buildHistoryEntries, countNewRecords, groupByMonth } from './workout-history';
import type { WorkoutListItem } from './workout-repository';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function aSet(overrides: Partial<LoggedSet> = {}): LoggedSet {
  return { position: 0, weightKg: 100, reps: 5, type: 'normal', completedAt: 1, ...overrides };
}

function aWorkout(id: string, startedAt: number, exercises: { exerciseId: string; sets: LoggedSet[] }[]): WorkoutListItem {
  return {
    id,
    name: `Workout ${id}`,
    startedAt,
    finishedAt: startedAt + HOUR,
    exercises: exercises.map((exercise, index) => ({ id: `${id}-${index}`, exerciseName: exercise.exerciseId, ...exercise })),
  };
}

describe('bestSet', () => {
  it('picks the completed set with the highest estimated one rep max', () => {
    const sets = [aSet({ weightKg: 100, reps: 5 }), aSet({ weightKg: 90, reps: 10 }), aSet({ weightKg: 120, reps: 1, completedAt: null })];
    expect(bestSet(sets)).toEqual({ weightKg: 90, reps: 10 });
  });

  it('falls back to reps when no set carries weight', () => {
    const sets = [aSet({ weightKg: null, reps: 12 }), aSet({ weightKg: null, reps: 15 })];
    expect(bestSet(sets)).toEqual({ weightKg: null, reps: 15 });
  });

  it('returns null without completed sets', () => {
    expect(bestSet([aSet({ completedAt: null })])).toBeNull();
  });
});

describe('countNewRecords', () => {
  it('counts the record kinds each workout beats against every earlier workout', () => {
    const workouts = [
      aWorkout('c', 3 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 100, reps: 5 })] }]),
      aWorkout('b', 2 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 110, reps: 5 })] }]),
      aWorkout('a', 1 * DAY, [
        { exerciseId: 'bench', sets: [aSet({ weightKg: 100, reps: 5 })] },
        { exerciseId: 'squat', sets: [aSet({ weightKg: 140, reps: 5 })] },
      ]),
    ];

    const records = countNewRecords(workouts);

    expect(records.get('a')).toBe(0);
    expect(records.get('b')).toBe(3);
    expect(records.get('c')).toBe(0);
  });

  it('counts each record kind that improves', () => {
    const workouts = [
      aWorkout('b', 2 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 100, reps: 8 })] }]),
      aWorkout('a', 1 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 110, reps: 3 })] }]),
    ];
    expect(countNewRecords(workouts).get('b')).toBe(3);
  });

  it('ignores warmups and unfinished sets', () => {
    const workouts = [
      aWorkout('b', 2 * DAY, [
        { exerciseId: 'bench', sets: [aSet({ weightKg: 200, reps: 5, type: 'warmup' }), aSet({ weightKg: 200, reps: 5, completedAt: null })] },
      ]),
      aWorkout('a', 1 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 100, reps: 5 })] }]),
    ];
    expect(countNewRecords(workouts).get('b')).toBe(0);
  });
});

describe('buildHistoryEntries', () => {
  it('summarizes each workout with per exercise lines, volume, duration and records', () => {
    const workouts = [
      aWorkout('b', 2 * DAY, [
        {
          exerciseId: 'bench',
          sets: [aSet({ weightKg: 100, reps: 5 }), aSet({ weightKg: 105, reps: 5 }), aSet({ weightKg: 50, reps: 10, completedAt: null })],
        },
        { exerciseId: 'pullup', sets: [aSet({ weightKg: null, reps: 10 })] },
      ]),
      aWorkout('a', 1 * DAY, [{ exerciseId: 'bench', sets: [aSet({ weightKg: 100, reps: 5 })] }]),
    ];

    const [latest, first] = buildHistoryEntries(workouts);

    expect(latest).toEqual({
      id: 'b',
      name: 'Workout b',
      startedAt: 2 * DAY,
      durationMs: HOUR,
      volume: 1025,
      recordCount: 3,
      exercises: [
        { id: 'b-0', exerciseName: 'bench', setCount: 2, bestSet: { weightKg: 105, reps: 5 } },
        { id: 'b-1', exerciseName: 'pullup', setCount: 1, bestSet: { weightKg: null, reps: 10 } },
      ],
    });
    expect(first!.recordCount).toBe(0);
  });
});

describe('groupByMonth', () => {
  it('groups items by calendar month keeping their order', () => {
    const items = [
      { id: 'c', startedAt: new Date(2026, 2, 20).getTime() },
      { id: 'b', startedAt: new Date(2026, 2, 3).getTime() },
      { id: 'a', startedAt: new Date(2025, 11, 31).getTime() },
    ];

    expect(groupByMonth(items)).toEqual([
      { key: '2026-2', monthStart: new Date(2026, 2, 1).getTime(), data: [items[0], items[1]] },
      { key: '2025-11', monthStart: new Date(2025, 11, 1).getTime(), data: [items[2]] },
    ]);
  });

  it('returns no sections for no items', () => {
    expect(groupByMonth([])).toEqual([]);
  });
});
