# Offline Mobile App (Plan 1 of 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fully offline Android workout logger (exercises, routines, live workouts with rest timer, history, records, progression charts) that can replace Strong. Cloud sync (Plan 2) and the web dashboard (Plan 3) come later.

**Architecture:** Bun workspaces monorepo. `packages/domain` holds pure TypeScript record/progression logic. `apps/mobile` is an Expo SDK 57 app whose source of truth is SQLite via Drizzle; repositories are synchronous functions taking a `RepoContext` (`db`, `now`, `newId`) so they run identically on the phone (expo-sqlite) and in Node tests (better-sqlite3). Screens follow container/presentational: `app/` routes read with `useQuery` and write with `mutate`; `src/features/*/components` are presentational.

**Tech Stack:** Bun 1.2 workspaces, TypeScript ~6.0.3, Vitest 5, Expo SDK 57 (React Native 0.86.3, React 19.2.3), expo-router, expo-sqlite, Drizzle ORM 0.45 + drizzle-kit 0.31, better-sqlite3 (tests only), expo-notifications, @tanstack/charts 1.1 (`/react-native` entry) + react-native-svg 15.15.4 + d3-scale 4, EAS Build (cloud APK builds; no local Android SDK).

**Spec:** `docs/superpowers/specs/2026-10-14-workout-app-design.md`

## Global Constraints

- Monorepo uses Bun workspaces (root `package.json` `workspaces`), no pnpm.
- Expo SDK 57 exactly; install native modules with `bunx expo install` so versions match SDK 57.
- `react-native-svg` must stay at `15.15.4` (TanStack Charts peer `>=15.15.4 <16`).
- Weight is always kilograms (`weight_kg`); no pound support anywhere.
- Android only. No iOS config work.
- Every table has `created_at`, `updated_at`, `deleted_at`; all timestamps are epoch milliseconds (integers) in SQLite.
- Every write stamps `updated_at`; deletes are soft deletes (`deleted_at` + `updated_at`), cascading to children.
- IDs are UUIDs generated on device (`expo-crypto` `randomUUID`).
- Records are derived from sets, never stored.
- UI copy, identifiers, and comments in English.
- Hook files are named `use-*.ts` and are always `.ts`, never `.tsx`; JSX lives in separate `.tsx` components.
- No redundant comments; code should speak for itself.
- Commits use conventional commits with no AI attribution and no `Co-Authored-By` line.
- Shell commands use `bat`/`rg`/`fd`/`sd`/`eza`, never `cat`/`grep`/`find`/`sed`/`ls`.
- All native modules (including `expo-secure-store`, needed by Plan 2) are installed before the first EAS development build, so later JS-only work never needs a rebuild.

## Spec Refinements (decided while planning)

- `sets.weight_kg` and `sets.reps` are nullable until the set is completed (Strong shows empty rows prefilled with placeholders).
- The "Previous" column is matched by row order: the i-th set row shows the i-th completed set of the last finished session.
- The first ever session of an exercise reports no new records (otherwise every new exercise shows four trophies).
- A workout and a routine cannot contain the same exercise twice.
- Finishing a workout soft-deletes unchecked sets and exercises left with no sets.
- Local-only `settings(key, value)` table (default rest time, persisted rest timer); it is never synced.
- When a set is checked with empty fields, each empty field falls back to the previous value; weight falls back to `0`; a set without reps cannot be checked.

## Review Focus

1. Argentine/Spanish Android keyboards type `82,5` in the decimal pad → must store `82.5` (Task 10, `parseWeight` test).
2. Tapping ✓ while the reps field is still focused (no blur yet) → must store the typed reps, not the previous fallback (Task 7, "typed values win over fallback" test; Task 13 passes the draft on toggle).
3. App killed during a rest timer → on relaunch an expired timer must not reappear and a running one must resume (Task 9, `loadRestTimer` tests).
4. Editing a past workout's set → records, charts, and previous values must reflect the edit immediately (Task 8, "reflects edits to past sets" test).
5. A discarded or deleted workout → must not count toward records, previous values, or history (Task 8, "excludes deleted workouts" test).

---

## File Structure

```
workout-app/
├── package.json                      Bun workspaces root, test/typecheck scripts
├── .gitignore
├── packages/domain/
│   ├── package.json, tsconfig.json
│   └── src/
│       ├── index.ts                  public exports
│       ├── types.ts                  SetType, LoggedSet, ExerciseSession, CountingSet
│       ├── one-rep-max.ts            Epley estimate
│       ├── counting.ts               which sets count
│       ├── metrics.ts                per-session metrics, total volume
│       ├── records.ts                all-time records per exercise
│       ├── new-records.ts            records beaten by a session
│       ├── progression.ts            chart series
│       ├── previous-sets.ts          "Previous" column data
│       └── test-builders.ts          aSet/aSession (tests only)
└── apps/mobile/
    ├── app.json, eas.json, package.json, tsconfig.json
    ├── babel.config.js, metro.config.js, drizzle.config.ts, vitest.config.ts
    ├── drizzle/                      generated migrations (SQL + migrations.js)
    ├── test/
    │   ├── test-context.ts           in-memory better-sqlite3 RepoContext
    │   └── fixtures.ts               addExercise, logWorkout
    ├── app/                          expo-router routes (containers)
    │   ├── _layout.tsx               migrations gate, seed, Stack
    │   ├── (tabs)/_layout.tsx        Train / History / Exercises / Settings
    │   ├── (tabs)/index.tsx          Train
    │   ├── (tabs)/history.tsx
    │   ├── (tabs)/exercises.tsx
    │   ├── (tabs)/settings.tsx
    │   ├── routine/[id].tsx          create ("new") or edit routine
    │   ├── workout/[id].tsx          active or past workout editor
    │   ├── workout/summary/[id].tsx
    │   ├── exercise/[id].tsx         records / charts / history
    │   └── exercise/new.tsx
    └── src/
        ├── db/
        │   ├── schema.ts             Drizzle tables
        │   ├── context.ts            Db and RepoContext types
        │   ├── client.ts             expo-sqlite db + appContext
        │   ├── db-changes.ts         change version + mutate()
        │   ├── use-query.ts          reactive read hook
        │   └── attempt-mutation.ts   mutate + error alert
        ├── ui/
        │   ├── theme.ts, format.ts, show-error.ts
        │   ├── button.tsx, text-field.tsx, stepper.tsx
        │   ├── segmented-control.tsx, empty-state.tsx
        └── features/
            ├── exercises/
            │   ├── exercise-repository.ts, seed-exercises.ts
            │   ├── exercise-history.ts, record-format.ts
            │   └── components/ exercise-row.tsx, equipment-chips.tsx,
            │       exercise-picker-modal.tsx, exercise-records-view.tsx,
            │       progression-chart.tsx, exercise-charts.tsx,
            │       exercise-session-list.tsx
            ├── routines/
            │   ├── routine-repository.ts
            │   └── components/ routine-card.tsx, routine-editor.tsx
            ├── workouts/
            │   ├── workout-repository.ts, workout-summary.ts, set-input.ts
            │   └── components/ workout-editor.tsx, workout-exercise-card.tsx,
            │       set-row-view.tsx, rest-timer-bar.tsx, elapsed-time.tsx,
            │       workout-history-card.tsx
            ├── rest-timer/
            │   ├── rest-timer.ts, rest-timer-storage.ts
            │   ├── rest-timer-notifications.ts, rest-timer-store.ts
            │   └── use-rest-timer.ts
            └── settings/settings-repository.ts
```

Tests live next to the file they test as `*.test.ts`.

---

### Task 1: Monorepo root and domain basics (1RM + counting rule)

**Files:**
- Create: `package.json`, `.gitignore`
- Create: `packages/domain/package.json`, `packages/domain/tsconfig.json`
- Create: `packages/domain/src/types.ts`, `one-rep-max.ts`, `counting.ts`, `test-builders.ts`, `index.ts`
- Test: `packages/domain/src/one-rep-max.test.ts`, `packages/domain/src/counting.test.ts`

**Interfaces:**
- Produces:
  - `type SetType = 'normal' | 'warmup' | 'drop' | 'failure'`, `const SET_TYPES: readonly SetType[]`
  - `interface LoggedSet { position: number; weightKg: number | null; reps: number | null; type: SetType; completedAt: number | null }`
  - `interface ExerciseSession { workoutId: string; startedAt: number; finishedAt: number | null; sets: LoggedSet[] }`
  - `interface CountingSet extends LoggedSet { weightKg: number; reps: number; completedAt: number }`
  - `estimateOneRepMax(weightKg: number, reps: number): number | null`
  - `isCountingSet(set: LoggedSet): set is CountingSet`, `countingSets(session: ExerciseSession): CountingSet[]`

- [ ] **Step 1: Create the workspace root**

`package.json`:

```json
{
  "name": "workout-app",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "trustedDependencies": ["better-sqlite3"],
  "scripts": {
    "test": "bun run --filter './packages/*' --filter './apps/*' test",
    "typecheck": "bun run --filter './packages/*' --filter './apps/*' typecheck"
  }
}
```

`.gitignore`:

```
node_modules/
.expo/
dist/
android/
ios/
*.tsbuildinfo
.env*
```

`packages/domain/package.json`:

```json
{
  "name": "@workout/domain",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```

`packages/domain/tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2023"],
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

Run: `cd packages/domain && bun add -d typescript@~6.0.3 vitest@^5.0.4`
Expected: `bun.lock` created at the root, devDependencies added.

- [ ] **Step 2: Write the types and test builders**

`packages/domain/src/types.ts`:

```ts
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
```

`packages/domain/src/test-builders.ts`:

```ts
import type { ExerciseSession, LoggedSet } from './types';

export function aSet(overrides: Partial<LoggedSet> = {}): LoggedSet {
  return { position: 0, weightKg: 100, reps: 5, type: 'normal', completedAt: 1, ...overrides };
}

export function aSession(overrides: Partial<ExerciseSession> = {}): ExerciseSession {
  return { workoutId: 'w1', startedAt: 1_000, finishedAt: 2_000, sets: [aSet()], ...overrides };
}
```

- [ ] **Step 3: Write the failing tests**

`packages/domain/src/one-rep-max.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { estimateOneRepMax } from './one-rep-max';

describe('estimateOneRepMax', () => {
  it('returns the weight itself for a single rep', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
  });

  it('applies the Epley formula for multiple reps', () => {
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.333, 3);
  });

  it('accepts up to 12 reps', () => {
    expect(estimateOneRepMax(100, 12)).toBeCloseTo(140, 5);
  });

  it('returns null above 12 reps', () => {
    expect(estimateOneRepMax(100, 13)).toBeNull();
  });

  it('returns null for zero reps', () => {
    expect(estimateOneRepMax(100, 0)).toBeNull();
  });
});
```

`packages/domain/src/counting.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { countingSets, isCountingSet } from './counting';
import { aSession, aSet } from './test-builders';

describe('isCountingSet', () => {
  it('counts a completed normal set', () => {
    expect(isCountingSet(aSet())).toBe(true);
  });

  it.each(['drop', 'failure'] as const)('counts a completed %s set', (type) => {
    expect(isCountingSet(aSet({ type }))).toBe(true);
  });

  it('ignores warmup sets', () => {
    expect(isCountingSet(aSet({ type: 'warmup' }))).toBe(false);
  });

  it('ignores sets that are not completed', () => {
    expect(isCountingSet(aSet({ completedAt: null }))).toBe(false);
  });

  it('ignores sets without reps', () => {
    expect(isCountingSet(aSet({ reps: null }))).toBe(false);
    expect(isCountingSet(aSet({ reps: 0 }))).toBe(false);
  });

  it('ignores sets without weight', () => {
    expect(isCountingSet(aSet({ weightKg: null }))).toBe(false);
  });

  it('counts bodyweight sets logged with zero weight', () => {
    expect(isCountingSet(aSet({ weightKg: 0 }))).toBe(true);
  });
});

describe('countingSets', () => {
  it('returns nothing for an unfinished session', () => {
    expect(countingSets(aSession({ finishedAt: null }))).toEqual([]);
  });

  it('keeps only counting sets of a finished session', () => {
    const working = aSet({ position: 1 });
    const session = aSession({ sets: [aSet({ position: 0, type: 'warmup' }), working, aSet({ position: 2, completedAt: null })] });
    expect(countingSets(session)).toEqual([working]);
  });
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `cd packages/domain && bunx vitest run`
Expected: FAIL, `Failed to resolve import "./one-rep-max"` and `"./counting"`.

- [ ] **Step 5: Implement**

`packages/domain/src/one-rep-max.ts`:

```ts
export const MAX_REPS_FOR_ESTIMATE = 12;

export function estimateOneRepMax(weightKg: number, reps: number): number | null {
  if (reps < 1 || reps > MAX_REPS_FOR_ESTIMATE) return null;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}
```

`packages/domain/src/counting.ts`:

```ts
import type { CountingSet, ExerciseSession, LoggedSet } from './types';

export function isCountingSet(set: LoggedSet): set is CountingSet {
  return (
    set.completedAt !== null &&
    set.type !== 'warmup' &&
    set.weightKg !== null &&
    set.reps !== null &&
    set.reps >= 1
  );
}

export function countingSets(session: ExerciseSession): CountingSet[] {
  if (session.finishedAt === null) return [];
  return session.sets.filter(isCountingSet);
}
```

`packages/domain/src/index.ts`:

```ts
export * from './types';
export * from './one-rep-max';
export * from './counting';
```

- [ ] **Step 6: Run tests and typecheck**

Run: `cd packages/domain && bunx vitest run && bunx tsc --noEmit`
Expected: all tests PASS, no type errors.

- [ ] **Step 7: Commit**

```bash
git add package.json .gitignore bun.lock packages/domain
git commit -m "feat(domain): add workspace root, 1RM estimate and counting rule"
```

---

### Task 2: Session metrics and all-time records

**Files:**
- Create: `packages/domain/src/metrics.ts`, `packages/domain/src/records.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/src/metrics.test.ts`, `packages/domain/src/records.test.ts`

**Interfaces:**
- Consumes: `countingSets`, `estimateOneRepMax`, `ExerciseSession` (Task 1)
- Produces:
  - `interface SessionMetrics { maxWeightKg: number; estimatedOneRepMax: number | null; bestSetVolume: number; maxReps: number; volume: number }`
  - `computeSessionMetrics(session: ExerciseSession): SessionMetrics | null`
  - `totalVolume(sessions: ExerciseSession[]): number`
  - `maxOfNullable(a: number | null, b: number | null): number | null`
  - `type RecordKind = 'maxWeightKg' | 'estimatedOneRepMax' | 'bestSetVolume' | 'maxReps'`, `const RECORD_KINDS: readonly RecordKind[]`
  - `type ExerciseRecords = Record<RecordKind, number | null>`
  - `computeExerciseRecords(sessions: ExerciseSession[]): ExerciseRecords`

- [ ] **Step 1: Write the failing tests**

`packages/domain/src/metrics.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { computeSessionMetrics, totalVolume } from './metrics';
import { aSession, aSet } from './test-builders';

describe('computeSessionMetrics', () => {
  it('returns null when no set counts', () => {
    expect(computeSessionMetrics(aSession({ sets: [aSet({ type: 'warmup' })] }))).toBeNull();
  });

  it('computes every metric from counting sets only', () => {
    const session = aSession({
      sets: [
        aSet({ position: 0, weightKg: 60, reps: 10, type: 'warmup' }),
        aSet({ position: 1, weightKg: 100, reps: 5 }),
        aSet({ position: 2, weightKg: 90, reps: 8 }),
      ],
    });

    const metrics = computeSessionMetrics(session);

    expect(metrics).toMatchObject({ maxWeightKg: 100, bestSetVolume: 720, maxReps: 8, volume: 1220 });
    expect(metrics?.estimatedOneRepMax).toBeCloseTo(116.667, 3);
  });

  it('leaves the 1RM estimate null when every set exceeds 12 reps', () => {
    const metrics = computeSessionMetrics(aSession({ sets: [aSet({ weightKg: 40, reps: 15 })] }));
    expect(metrics).toMatchObject({ estimatedOneRepMax: null, maxReps: 15, volume: 600 });
  });
});

describe('totalVolume', () => {
  it('sums the volume of every session and ignores sessions without counting sets', () => {
    const sessions = [
      aSession({ sets: [aSet({ weightKg: 100, reps: 5 })] }),
      aSession({ sets: [aSet({ weightKg: 50, reps: 10 })] }),
      aSession({ finishedAt: null }),
    ];
    expect(totalVolume(sessions)).toBe(1000);
  });
});
```

`packages/domain/src/records.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { computeExerciseRecords } from './records';
import { aSession, aSet } from './test-builders';

describe('computeExerciseRecords', () => {
  it('returns null records without history', () => {
    expect(computeExerciseRecords([])).toEqual({
      maxWeightKg: null,
      estimatedOneRepMax: null,
      bestSetVolume: null,
      maxReps: null,
    });
  });

  it('takes the best value of each metric across sessions', () => {
    const records = computeExerciseRecords([
      aSession({ workoutId: 'a', sets: [aSet({ weightKg: 100, reps: 5 })] }),
      aSession({ workoutId: 'b', sets: [aSet({ weightKg: 80, reps: 12 })] }),
    ]);

    expect(records).toMatchObject({ maxWeightKg: 100, bestSetVolume: 960, maxReps: 12 });
    expect(records.estimatedOneRepMax).toBeCloseTo(116.667, 3);
  });

  it('ignores unfinished sessions', () => {
    const records = computeExerciseRecords([aSession({ finishedAt: null, sets: [aSet({ weightKg: 200 })] })]);
    expect(records.maxWeightKg).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd packages/domain && bunx vitest run`
Expected: FAIL, `Failed to resolve import "./metrics"` and `"./records"`.

- [ ] **Step 3: Implement**

`packages/domain/src/metrics.ts`:

```ts
import { countingSets } from './counting';
import { estimateOneRepMax } from './one-rep-max';
import type { ExerciseSession } from './types';

export interface SessionMetrics {
  maxWeightKg: number;
  estimatedOneRepMax: number | null;
  bestSetVolume: number;
  maxReps: number;
  volume: number;
}

export function maxOfNullable(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.max(a, b);
}

export function computeSessionMetrics(session: ExerciseSession): SessionMetrics | null {
  const sets = countingSets(session);
  if (sets.length === 0) return null;

  return sets.reduce<SessionMetrics>(
    (metrics, set) => {
      const setVolume = set.weightKg * set.reps;
      return {
        maxWeightKg: Math.max(metrics.maxWeightKg, set.weightKg),
        estimatedOneRepMax: maxOfNullable(metrics.estimatedOneRepMax, estimateOneRepMax(set.weightKg, set.reps)),
        bestSetVolume: Math.max(metrics.bestSetVolume, setVolume),
        maxReps: Math.max(metrics.maxReps, set.reps),
        volume: metrics.volume + setVolume,
      };
    },
    { maxWeightKg: 0, estimatedOneRepMax: null, bestSetVolume: 0, maxReps: 0, volume: 0 },
  );
}

export function totalVolume(sessions: ExerciseSession[]): number {
  return sessions.reduce((sum, session) => sum + (computeSessionMetrics(session)?.volume ?? 0), 0);
}
```

`packages/domain/src/records.ts`:

```ts
import { computeSessionMetrics, maxOfNullable } from './metrics';
import type { ExerciseSession } from './types';

export const RECORD_KINDS = ['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume', 'maxReps'] as const;

export type RecordKind = (typeof RECORD_KINDS)[number];

export type ExerciseRecords = Record<RecordKind, number | null>;

export function computeExerciseRecords(sessions: ExerciseSession[]): ExerciseRecords {
  const records: ExerciseRecords = { maxWeightKg: null, estimatedOneRepMax: null, bestSetVolume: null, maxReps: null };
  for (const session of sessions) {
    const metrics = computeSessionMetrics(session);
    if (!metrics) continue;
    for (const kind of RECORD_KINDS) {
      records[kind] = maxOfNullable(records[kind], metrics[kind]);
    }
  }
  return records;
}
```

Append to `packages/domain/src/index.ts`:

```ts
export * from './metrics';
export * from './records';
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd packages/domain && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "feat(domain): compute session metrics and all-time records"
```

---

### Task 3: New records, progression series, previous sets

**Files:**
- Create: `packages/domain/src/new-records.ts`, `progression.ts`, `previous-sets.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/src/new-records.test.ts`, `progression.test.ts`, `previous-sets.test.ts`

**Interfaces:**
- Consumes: `computeSessionMetrics`, `computeExerciseRecords`, `RECORD_KINDS`, `RecordKind` (Task 2)
- Produces:
  - `detectNewRecords(current: ExerciseSession, earlier: ExerciseSession[]): RecordKind[]`
  - `type ProgressionMetric = 'estimatedOneRepMax' | 'maxWeightKg' | 'volume'`
  - `interface ProgressionPoint { workoutId: string; date: Date; value: number }`
  - `buildProgressionSeries(sessions: ExerciseSession[], metric: ProgressionMetric): ProgressionPoint[]`
  - `interface PreviousSet { weightKg: number; reps: number }`
  - `findPreviousSets(sessions: ExerciseSession[]): PreviousSet[]`

- [ ] **Step 1: Write the failing tests**

`packages/domain/src/new-records.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { detectNewRecords } from './new-records';
import { aSession, aSet } from './test-builders';

describe('detectNewRecords', () => {
  const earlier = [aSession({ workoutId: 'old', sets: [aSet({ weightKg: 100, reps: 5 })] })];

  it('reports the metrics that beat every earlier session', () => {
    const current = aSession({ workoutId: 'new', sets: [aSet({ weightKg: 105, reps: 5 })] });
    expect(detectNewRecords(current, earlier)).toEqual(['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume']);
  });

  it('does not report ties', () => {
    const current = aSession({ workoutId: 'new', sets: [aSet({ weightKg: 100, reps: 5 })] });
    expect(detectNewRecords(current, earlier)).toEqual([]);
  });

  it('does not report records on the first session of an exercise', () => {
    expect(detectNewRecords(aSession(), [])).toEqual([]);
  });

  it('returns nothing when the current session has no counting sets', () => {
    const current = aSession({ sets: [aSet({ weightKg: 300, type: 'warmup' })] });
    expect(detectNewRecords(current, earlier)).toEqual([]);
  });
});
```

`packages/domain/src/progression.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { buildProgressionSeries } from './progression';
import { aSession, aSet } from './test-builders';

describe('buildProgressionSeries', () => {
  it('builds one point per finished session ordered by date', () => {
    const sessions = [
      aSession({ workoutId: 'b', startedAt: 2_000, sets: [aSet({ weightKg: 110 })] }),
      aSession({ workoutId: 'a', startedAt: 1_000, sets: [aSet({ weightKg: 100 })] }),
    ];

    expect(buildProgressionSeries(sessions, 'maxWeightKg')).toEqual([
      { workoutId: 'a', date: new Date(1_000), value: 100 },
      { workoutId: 'b', date: new Date(2_000), value: 110 },
    ]);
  });

  it('skips sessions without a value for the metric', () => {
    const sessions = [
      aSession({ workoutId: 'high-reps', sets: [aSet({ reps: 15 })] }),
      aSession({ workoutId: 'unfinished', finishedAt: null }),
    ];
    expect(buildProgressionSeries(sessions, 'estimatedOneRepMax')).toEqual([]);
  });
});
```

`packages/domain/src/previous-sets.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { findPreviousSets } from './previous-sets';
import { aSession, aSet } from './test-builders';

describe('findPreviousSets', () => {
  it('returns completed sets of the latest finished session in position order, warmups included', () => {
    const older = aSession({ workoutId: 'older', startedAt: 1_000, sets: [aSet({ weightKg: 50 })] });
    const latest = aSession({
      workoutId: 'latest',
      startedAt: 2_000,
      sets: [
        aSet({ position: 2, weightKg: 80, reps: 6 }),
        aSet({ position: 0, weightKg: 40, reps: 10, type: 'warmup' }),
        aSet({ position: 1, weightKg: 80, reps: 8 }),
        aSet({ position: 3, weightKg: 80, reps: 5, completedAt: null }),
      ],
    });

    expect(findPreviousSets([older, latest])).toEqual([
      { weightKg: 40, reps: 10 },
      { weightKg: 80, reps: 8 },
      { weightKg: 80, reps: 6 },
    ]);
  });

  it('ignores unfinished sessions', () => {
    expect(findPreviousSets([aSession({ finishedAt: null })])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd packages/domain && bunx vitest run`
Expected: FAIL on the three new imports.

- [ ] **Step 3: Implement**

`packages/domain/src/new-records.ts`:

```ts
import { computeSessionMetrics } from './metrics';
import { computeExerciseRecords, RECORD_KINDS, type RecordKind } from './records';
import type { ExerciseSession } from './types';

export function detectNewRecords(current: ExerciseSession, earlier: ExerciseSession[]): RecordKind[] {
  const metrics = computeSessionMetrics(current);
  if (!metrics) return [];
  const best = computeExerciseRecords(earlier);
  return RECORD_KINDS.filter((kind) => {
    const previous = best[kind];
    const value = metrics[kind];
    return previous !== null && value !== null && value > previous;
  });
}
```

`packages/domain/src/progression.ts`:

```ts
import { computeSessionMetrics } from './metrics';
import type { ExerciseSession } from './types';

export type ProgressionMetric = 'estimatedOneRepMax' | 'maxWeightKg' | 'volume';

export interface ProgressionPoint {
  workoutId: string;
  date: Date;
  value: number;
}

export function buildProgressionSeries(sessions: ExerciseSession[], metric: ProgressionMetric): ProgressionPoint[] {
  return [...sessions]
    .sort((a, b) => a.startedAt - b.startedAt)
    .flatMap((session) => {
      const value = computeSessionMetrics(session)?.[metric] ?? null;
      return value === null ? [] : [{ workoutId: session.workoutId, date: new Date(session.startedAt), value }];
    });
}
```

`packages/domain/src/previous-sets.ts`:

```ts
import type { ExerciseSession } from './types';

export interface PreviousSet {
  weightKg: number;
  reps: number;
}

export function findPreviousSets(sessions: ExerciseSession[]): PreviousSet[] {
  const latest = sessions
    .filter((session) => session.finishedAt !== null)
    .reduce<ExerciseSession | undefined>((best, session) => (!best || session.startedAt > best.startedAt ? session : best), undefined);

  return [...(latest?.sets ?? [])]
    .sort((a, b) => a.position - b.position)
    .flatMap((set) =>
      set.completedAt !== null && set.weightKg !== null && set.reps !== null ? [{ weightKg: set.weightKg, reps: set.reps }] : [],
    );
}
```

Append to `packages/domain/src/index.ts`:

```ts
export * from './new-records';
export * from './progression';
export * from './previous-sets';
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd packages/domain && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "feat(domain): detect new records, build progression series and previous sets"
```

---

### Task 4: Expo app scaffold and first development build on the phone

**Files:**
- Create: `apps/mobile/` (from template), `apps/mobile/eas.json`, `apps/mobile/babel.config.js`, `apps/mobile/metro.config.js`, `apps/mobile/app/_layout.tsx`, `apps/mobile/app/index.tsx`
- Modify: `apps/mobile/package.json`, `apps/mobile/app.json`, `apps/mobile/tsconfig.json`
- Delete: `apps/mobile/App.tsx`, `apps/mobile/index.ts`

**Interfaces:**
- Produces: a runnable Expo Router app named `@workout/mobile` with every native module of Plans 1 and 2 linked into a development build installed on the phone.

- [ ] **Step 1: Generate the app from the SDK 57 template**

Run from the repo root:

```bash
bunx create-expo-app@latest apps/mobile --template blank-typescript@sdk-57 --no-install
rm apps/mobile/App.tsx apps/mobile/index.ts
```

Expected: `apps/mobile/package.json` lists `expo ~57.0.29`, `react-native 0.86.3`, `typescript ~6.0.3`. If the generator created `apps/mobile/.git`, remove it with `rm -rf apps/mobile/.git`.

- [ ] **Step 2: Install dependencies**

Run from `apps/mobile`:

```bash
bun install
bunx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-sqlite expo-crypto expo-notifications expo-secure-store expo-dev-client react-native-svg @expo/vector-icons
bun add drizzle-orm@^0.45.4 @tanstack/charts@^1.1.0 d3-scale@^4.0.2
bun add -d drizzle-kit@^0.31.11 babel-plugin-inline-import vitest@^5.0.4 better-sqlite3@^13.0.3 @types/better-sqlite3 @types/d3-scale@^4.0.9
```

Add `"@workout/domain": "workspace:*"` to `dependencies` in `apps/mobile/package.json`, then run `bun install` from the repo root.

Run: `eza -l apps/mobile/node_modules/@workout`
Expected: `domain` is a symlink to `packages/domain`.

Then verify the chart peer:

Run: `rg '"react-native-svg"' apps/mobile/package.json`
Expected: `"react-native-svg": "15.15.4"`.

- [ ] **Step 3: Configure package, app, TypeScript, Babel, Metro, EAS**

In `apps/mobile/package.json` set `"name": "@workout/mobile"`, `"main": "expo-router/entry"`, and add scripts:

```json
"scripts": {
  "start": "expo start --dev-client",
  "test": "vitest run",
  "typecheck": "tsc --noEmit",
  "db:generate": "drizzle-kit generate"
}
```

Replace `apps/mobile/app.json`:

```json
{
  "expo": {
    "name": "Workout",
    "slug": "workout",
    "scheme": "workout",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "dark",
    "android": {
      "package": "com.peter.workout"
    },
    "plugins": ["expo-router", "expo-sqlite", "expo-notifications", "expo-secure-store"]
  }
}
```

Replace `apps/mobile/tsconfig.json`:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

`apps/mobile/babel.config.js`:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
```

`apps/mobile/metro.config.js`:

```js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('sql');

module.exports = config;
```

`apps/mobile/eas.json`:

```json
{
  "cli": { "version": ">= 16.0.0", "appVersionSource": "remote" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```

- [ ] **Step 4: Add the minimal router entry**

`apps/mobile/app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack />;
}
```

`apps/mobile/app/index.tsx`:

```tsx
import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Workout</Text>
    </View>
  );
}
```

Run: `cd apps/mobile && bunx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Build and install the development client (the human runs this)**

These commands are interactive (Expo account login, keystore generation). Ask the human to run them with the `!` prefix from `apps/mobile`:

```bash
bunx eas-cli@latest login
bunx eas-cli@latest init
bunx eas-cli@latest build --profile development --platform android
```

Expected: EAS prints a build URL and QR code; opening it on the phone downloads and installs the "Workout" development APK. `eas init` writes `extra.eas.projectId` into `app.json`.

- [ ] **Step 6: Run the app on the phone**

Run: `cd apps/mobile && bunx expo start --dev-client` (phone on the same Wi-Fi; add `--tunnel` if it cannot connect).
Expected: opening the installed Workout app connects to Metro and shows the text "Workout".

- [ ] **Step 7: Commit**

```bash
git add apps/mobile bun.lock
git commit -m "chore(mobile): scaffold Expo SDK 57 app with native modules and EAS profiles"
```

---

### Task 5: Local database schema, test harness, exercise repository and seed

**Files:**
- Create: `apps/mobile/src/db/schema.ts`, `apps/mobile/src/db/context.ts`, `apps/mobile/drizzle.config.ts`, `apps/mobile/vitest.config.ts`
- Create: `apps/mobile/drizzle/` (generated)
- Create: `apps/mobile/test/test-context.ts`, `apps/mobile/test/fixtures.ts`
- Create: `apps/mobile/src/features/exercises/exercise-repository.ts`, `apps/mobile/src/features/exercises/seed-exercises.ts`
- Test: `apps/mobile/src/features/exercises/exercise-repository.test.ts`

**Interfaces:**
- Consumes: `SetType` (Task 1)
- Produces:
  - Tables `exercises`, `routines`, `routineExercises`, `workouts`, `workoutExercises`, `sets`, `settings`; `EQUIPMENT`, `type Equipment`
  - `type Db = BaseSQLiteDatabase<'sync', any, typeof schema>`; `interface RepoContext { db: Db; now: () => number; newId: () => string }`
  - `createTestContext(): TestContext` where `TestContext extends RepoContext { advance(ms?: number): void }`
  - `addExercise(ctx: RepoContext, name: string, equipment?: Equipment): string`
  - `type Exercise`, `listExercises(ctx, filter?: { search?: string; equipment?: Equipment }): Exercise[]`, `getExercise(ctx, id): Exercise | undefined`, `createExercise(ctx, input: NewExercise): Exercise`, `seedExercises(ctx, seeds: readonly SeedExercise[]): void`, `SEED_EXERCISES: readonly SeedExercise[]`

- [ ] **Step 1: Write the schema and context types**

`apps/mobile/src/db/schema.ts`:

```ts
import type { SetType } from '@workout/domain';
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const EQUIPMENT = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'other'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

const timestamps = {
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  deletedAt: integer('deleted_at'),
};

export const exercises = sqliteTable('exercises', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  equipment: text('equipment', { enum: EQUIPMENT }).notNull(),
  muscleGroup: text('muscle_group').notNull(),
  isCustom: integer('is_custom', { mode: 'boolean' }).notNull(),
  ...timestamps,
});

export const routines = sqliteTable('routines', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  notes: text('notes'),
  position: integer('position').notNull(),
  ...timestamps,
});

export const routineExercises = sqliteTable('routine_exercises', {
  id: text('id').primaryKey(),
  routineId: text('routine_id').notNull().references(() => routines.id),
  exerciseId: text('exercise_id').notNull().references(() => exercises.id),
  position: integer('position').notNull(),
  targetSets: integer('target_sets').notNull(),
  restSeconds: integer('rest_seconds'),
  ...timestamps,
});

export const workouts = sqliteTable('workouts', {
  id: text('id').primaryKey(),
  routineId: text('routine_id').references(() => routines.id),
  name: text('name').notNull(),
  startedAt: integer('started_at').notNull(),
  finishedAt: integer('finished_at'),
  notes: text('notes'),
  ...timestamps,
});

export const workoutExercises = sqliteTable('workout_exercises', {
  id: text('id').primaryKey(),
  workoutId: text('workout_id').notNull().references(() => workouts.id),
  exerciseId: text('exercise_id').notNull().references(() => exercises.id),
  position: integer('position').notNull(),
  restSeconds: integer('rest_seconds'),
  ...timestamps,
});

export const sets = sqliteTable('sets', {
  id: text('id').primaryKey(),
  workoutExerciseId: text('workout_exercise_id').notNull().references(() => workoutExercises.id),
  position: integer('position').notNull(),
  weightKg: real('weight_kg'),
  reps: integer('reps'),
  type: text('type').$type<SetType>().notNull(),
  completedAt: integer('completed_at'),
  ...timestamps,
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
```

`apps/mobile/src/db/context.ts`:

```ts
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from './schema';

export type Db = BaseSQLiteDatabase<'sync', any, typeof schema>;

export interface RepoContext {
  db: Db;
  now: () => number;
  newId: () => string;
}
```

- [ ] **Step 2: Generate the first migration**

`apps/mobile/drizzle.config.ts`:

```ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/db/schema.ts',
  out: './drizzle',
});
```

Run: `cd apps/mobile && bunx drizzle-kit generate --name init`
Expected: `drizzle/0000_init.sql`, `drizzle/meta/_journal.json`, `drizzle/migrations.js` created; the SQL contains `CREATE TABLE \`sets\`` with `FOREIGN KEY (\`workout_exercise_id\`)`.

- [ ] **Step 3: Write the test harness**

`apps/mobile/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
```

`apps/mobile/test/test-context.ts`:

```ts
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { RepoContext } from '../src/db/context';
import * as schema from '../src/db/schema';

export interface TestContext extends RepoContext {
  advance(ms?: number): void;
}

export function createTestContext(): TestContext {
  const sqlite = new Database(':memory:');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: './drizzle' });

  let clock = 1_700_000_000_000;
  let sequence = 0;
  return {
    db,
    now: () => clock,
    newId: () => `id-${++sequence}`,
    advance: (ms = 1_000) => {
      clock += ms;
    },
  };
}
```

`apps/mobile/test/fixtures.ts`:

```ts
import type { RepoContext } from '../src/db/context';
import type { Equipment } from '../src/db/schema';
import { createExercise } from '../src/features/exercises/exercise-repository';

export function addExercise(ctx: RepoContext, name: string, equipment: Equipment = 'barbell'): string {
  return createExercise(ctx, { name, equipment, muscleGroup: 'Test' }).id;
}
```

- [ ] **Step 4: Write the failing repository tests**

`apps/mobile/src/features/exercises/exercise-repository.test.ts`:

```ts
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { addExercise } from '../../../test/fixtures';
import { exercises } from '../../db/schema';
import { createExercise, getExercise, listExercises, seedExercises } from './exercise-repository';
import { SEED_EXERCISES } from './seed-exercises';

describe('exercise repository', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('ships seed exercises with unique ids', () => {
    expect(new Set(SEED_EXERCISES.map((exercise) => exercise.id)).size).toBe(SEED_EXERCISES.length);
  });

  it('seeds the library only once', () => {
    seedExercises(ctx, SEED_EXERCISES);
    seedExercises(ctx, SEED_EXERCISES);
    const listed = listExercises(ctx);
    expect(listed).toHaveLength(SEED_EXERCISES.length);
    expect(listed.every((exercise) => !exercise.isCustom)).toBe(true);
  });

  it('lists exercises alphabetically', () => {
    addExercise(ctx, 'Squat');
    addExercise(ctx, 'Bench Press');
    expect(listExercises(ctx).map((exercise) => exercise.name)).toEqual(['Bench Press', 'Squat']);
  });

  it('searches by name ignoring case', () => {
    addExercise(ctx, 'Bench Press');
    addExercise(ctx, 'Squat');
    expect(listExercises(ctx, { search: '  bench ' }).map((exercise) => exercise.name)).toEqual(['Bench Press']);
  });

  it('filters by equipment', () => {
    addExercise(ctx, 'Bench Press', 'barbell');
    addExercise(ctx, 'Dumbbell Curl', 'dumbbell');
    expect(listExercises(ctx, { equipment: 'dumbbell' }).map((exercise) => exercise.name)).toEqual(['Dumbbell Curl']);
  });

  it('hides soft-deleted exercises', () => {
    const id = addExercise(ctx, 'Bench Press');
    ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, id)).run();
    expect(listExercises(ctx)).toEqual([]);
  });

  it('creates a custom exercise with a trimmed name and timestamps', () => {
    const created = createExercise(ctx, { name: '  Cable Fly ', equipment: 'cable', muscleGroup: ' Chest ' });
    expect(getExercise(ctx, created.id)).toEqual({
      id: created.id,
      name: 'Cable Fly',
      equipment: 'cable',
      muscleGroup: 'Chest',
      isCustom: true,
      createdAt: ctx.now(),
      updatedAt: ctx.now(),
      deletedAt: null,
    });
  });

  it('rejects a blank name', () => {
    expect(() => createExercise(ctx, { name: '   ', equipment: 'other', muscleGroup: '' })).toThrow('Exercise name is required');
  });
});
```

- [ ] **Step 5: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run`
Expected: FAIL, `Failed to resolve import "./exercise-repository"`.

- [ ] **Step 6: Implement the repository**

`apps/mobile/src/features/exercises/exercise-repository.ts`:

```ts
import { and, asc, eq, isNull, like, type SQL } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { exercises, type Equipment } from '../../db/schema';

export type Exercise = typeof exercises.$inferSelect;

export interface ExerciseFilter {
  search?: string;
  equipment?: Equipment;
}

export interface NewExercise {
  name: string;
  equipment: Equipment;
  muscleGroup: string;
}

export interface SeedExercise extends NewExercise {
  id: string;
}

export function listExercises({ db }: RepoContext, filter: ExerciseFilter = {}): Exercise[] {
  const conditions: SQL[] = [isNull(exercises.deletedAt)];
  const search = filter.search?.trim();
  if (search) conditions.push(like(exercises.name, `%${search}%`));
  if (filter.equipment) conditions.push(eq(exercises.equipment, filter.equipment));
  return db.select().from(exercises).where(and(...conditions)).orderBy(asc(exercises.name)).all();
}

export function getExercise({ db }: RepoContext, id: string): Exercise | undefined {
  return db.select().from(exercises).where(eq(exercises.id, id)).get();
}

export function createExercise(ctx: RepoContext, input: NewExercise): Exercise {
  const name = input.name.trim();
  if (!name) throw new Error('Exercise name is required');
  const now = ctx.now();
  const row: Exercise = {
    id: ctx.newId(),
    name,
    equipment: input.equipment,
    muscleGroup: input.muscleGroup.trim(),
    isCustom: true,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  ctx.db.insert(exercises).values(row).run();
  return row;
}

export function seedExercises(ctx: RepoContext, seeds: readonly SeedExercise[]): void {
  const now = ctx.now();
  ctx.db
    .insert(exercises)
    .values(seeds.map((seed) => ({ ...seed, isCustom: false, createdAt: now, updatedAt: now })))
    .onConflictDoNothing()
    .run();
}
```

`apps/mobile/src/features/exercises/seed-exercises.ts`:

```ts
import type { SeedExercise } from './exercise-repository';

export const SEED_EXERCISES: readonly SeedExercise[] = [
  { id: '72c42c0c-5660-4009-907c-d0521afce258', name: 'Bench Press', equipment: 'barbell', muscleGroup: 'Chest' },
  { id: '478dd66b-13a0-459a-9055-b9e8b395332d', name: 'Incline Bench Press', equipment: 'barbell', muscleGroup: 'Chest' },
  { id: '934d862d-c2b3-437b-8683-307c148b82a5', name: 'Dumbbell Bench Press', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: 'd909fc3c-46fa-41d9-b595-36be7a7ed4b9', name: 'Incline Dumbbell Press', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: '40ab44ce-9eed-45fd-8876-fa5f51c78572', name: 'Dumbbell Fly', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: 'fe0a2ec3-54b9-416d-a44b-f60373415d87', name: 'Cable Crossover', equipment: 'cable', muscleGroup: 'Chest' },
  { id: 'fb6ea9e5-42d4-4065-bdae-f1a39642a5ce', name: 'Push-up', equipment: 'bodyweight', muscleGroup: 'Chest' },
  { id: '9e926f85-4177-483a-b2a7-3fb1fdd1aaf4', name: 'Dip', equipment: 'bodyweight', muscleGroup: 'Chest' },
  { id: 'df666360-c8b3-4d4f-82e4-52b119781c18', name: 'Overhead Press', equipment: 'barbell', muscleGroup: 'Shoulders' },
  { id: '5604f6d5-0e81-4859-93a4-eb7a1748387c', name: 'Dumbbell Shoulder Press', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '9249273d-f1cd-41d9-b67c-2e0df2e721d9', name: 'Lateral Raise', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '93dec87d-9fae-4acf-94d5-4bf8bc5399e6', name: 'Face Pull', equipment: 'cable', muscleGroup: 'Shoulders' },
  { id: 'e64490d6-9d99-4f17-afbb-d34624f7d165', name: 'Rear Delt Fly', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '56d44086-4c4f-4fba-be10-386f80b98a69', name: 'Deadlift', equipment: 'barbell', muscleGroup: 'Back' },
  { id: '6acd297d-2132-4baf-9c71-911de412b871', name: 'Barbell Row', equipment: 'barbell', muscleGroup: 'Back' },
  { id: '24a9c1b9-7074-4f4f-b081-7ee3c50f80b4', name: 'Dumbbell Row', equipment: 'dumbbell', muscleGroup: 'Back' },
  { id: '36fb50d9-6beb-4b98-868e-7850d5a741d2', name: 'Pull-up', equipment: 'bodyweight', muscleGroup: 'Back' },
  { id: '49a76154-3781-42db-95f0-f0b104a95317', name: 'Chin-up', equipment: 'bodyweight', muscleGroup: 'Back' },
  { id: '981ab267-5fc9-4f31-a2a6-617051c9f1fe', name: 'Lat Pulldown', equipment: 'cable', muscleGroup: 'Back' },
  { id: 'b01c6e05-1a86-4b52-ab1a-51bcca26802e', name: 'Seated Cable Row', equipment: 'cable', muscleGroup: 'Back' },
  { id: '48fc6543-bb88-4fa9-a5d5-ef4b3f22e8d7', name: 'Squat', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: '6785974e-be83-4bd2-b3f1-10674acb9d39', name: 'Front Squat', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: '423fd87f-6132-4dd8-abc6-9ae5efdb1209', name: 'Romanian Deadlift', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: 'a31304c7-7299-4cad-be10-5a3d4b8b771d', name: 'Leg Press', equipment: 'machine', muscleGroup: 'Legs' },
  { id: '2e57e1e8-61e6-403b-ba52-25d3d7922990', name: 'Leg Extension', equipment: 'machine', muscleGroup: 'Legs' },
  { id: 'c4dcc717-b9af-4040-8ab2-b6c0cf91af97', name: 'Lying Leg Curl', equipment: 'machine', muscleGroup: 'Legs' },
  { id: 'b9ba69fc-1494-4684-befc-25f3853f37cb', name: 'Bulgarian Split Squat', equipment: 'dumbbell', muscleGroup: 'Legs' },
  { id: '82f6af83-e879-4e57-9bd5-feda295774b5', name: 'Walking Lunge', equipment: 'dumbbell', muscleGroup: 'Legs' },
  { id: '8dbb986e-b386-4880-8d19-b82106413f68', name: 'Hip Thrust', equipment: 'barbell', muscleGroup: 'Glutes' },
  { id: 'd13bcc6c-c260-417c-8003-c057c59d7537', name: 'Standing Calf Raise', equipment: 'machine', muscleGroup: 'Calves' },
  { id: '6ba5908e-787e-4fc2-8ab2-567536c8f08b', name: 'Barbell Curl', equipment: 'barbell', muscleGroup: 'Biceps' },
  { id: '27f75470-8440-447f-80a4-2b22088bf292', name: 'Dumbbell Curl', equipment: 'dumbbell', muscleGroup: 'Biceps' },
  { id: '17901ef4-370c-4ca1-8211-6cd245113318', name: 'Hammer Curl', equipment: 'dumbbell', muscleGroup: 'Biceps' },
  { id: '4dc06f78-70e9-4706-922b-ab9e5a1ca5b0', name: 'Preacher Curl', equipment: 'barbell', muscleGroup: 'Biceps' },
  { id: '15f7de2c-f725-450b-8ee2-be108c8e51df', name: 'Triceps Pushdown', equipment: 'cable', muscleGroup: 'Triceps' },
  { id: 'ca94bb8e-1180-47fb-8511-76834100f82e', name: 'Skull Crusher', equipment: 'barbell', muscleGroup: 'Triceps' },
  { id: 'fd333672-0fe1-4c88-b03d-50f37275ea8e', name: 'Overhead Triceps Extension', equipment: 'dumbbell', muscleGroup: 'Triceps' },
  { id: '8caddf82-1f58-4a26-a89b-c9ed61f6a56e', name: 'Close-Grip Bench Press', equipment: 'barbell', muscleGroup: 'Triceps' },
  { id: 'c1343536-910e-4fa7-af1a-ea7c0c254f96', name: 'Hanging Leg Raise', equipment: 'bodyweight', muscleGroup: 'Core' },
  { id: '2f550421-a464-46df-9d47-5797509bb9df', name: 'Cable Crunch', equipment: 'cable', muscleGroup: 'Core' },
];
```

- [ ] **Step 7: Run tests and typecheck**

Run: `cd apps/mobile && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS. If `better-sqlite3` fails to load its native binary, run `bun pm trust better-sqlite3` from the repo root and retry.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile bun.lock
git commit -m "feat(mobile): add SQLite schema, migrations and exercise repository"
```

---

### Task 6: Routine repository

**Files:**
- Create: `apps/mobile/src/features/routines/routine-repository.ts`
- Test: `apps/mobile/src/features/routines/routine-repository.test.ts`

**Interfaces:**
- Consumes: `RepoContext`, `Db`, tables (Task 5), `addExercise` fixture
- Produces:
  - `interface RoutineExerciseInput { exerciseId: string; targetSets: number; restSeconds: number | null }`
  - `interface SaveRoutineInput { id?: string; name: string; notes: string | null; exercises: RoutineExerciseInput[] }`
  - `interface RoutineSummary { id: string; name: string; exerciseNames: string[] }`
  - `interface RoutineExerciseDetail { id: string; exerciseId: string; exerciseName: string; position: number; targetSets: number; restSeconds: number | null }`
  - `interface RoutineDetail { id: string; name: string; notes: string | null; exercises: RoutineExerciseDetail[] }`
  - `saveRoutine(ctx, input): string`, `listRoutines(ctx): RoutineSummary[]`, `getRoutineDetail(ctx, id): RoutineDetail | undefined`, `deleteRoutine(ctx, id): void`

- [ ] **Step 1: Write the failing tests**

`apps/mobile/src/features/routines/routine-repository.test.ts`:

```ts
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { routineExercises, routines } from '../../db/schema';
import { deleteRoutine, getRoutineDetail, listRoutines, saveRoutine } from './routine-repository';

describe('routine repository', () => {
  let ctx: TestContext;
  let bench: string;
  let squat: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
    squat = addExercise(ctx, 'Squat');
  });

  it('creates a routine with exercises in the given order', () => {
    const id = saveRoutine(ctx, {
      name: ' Push Day ',
      notes: null,
      exercises: [
        { exerciseId: squat, targetSets: 5, restSeconds: 180 },
        { exerciseId: bench, targetSets: 3, restSeconds: null },
      ],
    });

    expect(getRoutineDetail(ctx, id)).toEqual({
      id,
      name: 'Push Day',
      notes: null,
      exercises: [
        expect.objectContaining({ exerciseId: squat, exerciseName: 'Squat', position: 0, targetSets: 5, restSeconds: 180 }),
        expect.objectContaining({ exerciseId: bench, exerciseName: 'Bench Press', position: 1, targetSets: 3, restSeconds: null }),
      ],
    });
  });

  it('lists routines in creation order with exercise names', () => {
    saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    saveRoutine(ctx, { name: 'B', notes: null, exercises: [] });
    expect(listRoutines(ctx)).toEqual([
      expect.objectContaining({ name: 'A', exerciseNames: ['Bench Press'] }),
      expect.objectContaining({ name: 'B', exerciseNames: [] }),
    ]);
  });

  it('replaces exercises when editing and stamps updated_at', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    ctx.advance();

    saveRoutine(ctx, { id, name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, targetSets: 4, restSeconds: 120 }] });

    expect(getRoutineDetail(ctx, id)).toMatchObject({ name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, targetSets: 4 }] });
    expect(ctx.db.select().from(routines).where(eq(routines.id, id)).get()?.updatedAt).toBe(ctx.now());
    const oldRow = ctx.db.select().from(routineExercises).where(eq(routineExercises.exerciseId, bench)).get();
    expect(oldRow?.deletedAt).toBe(ctx.now());
  });

  it('rejects a blank name', () => {
    expect(() => saveRoutine(ctx, { name: ' ', notes: null, exercises: [] })).toThrow('Routine name is required');
  });

  it('rejects repeated exercises', () => {
    const repeated = { exerciseId: bench, targetSets: 3, restSeconds: null };
    expect(() => saveRoutine(ctx, { name: 'A', notes: null, exercises: [repeated, repeated] })).toThrow(
      'A routine cannot repeat an exercise',
    );
  });

  it('rejects target sets below one', () => {
    expect(() =>
      saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 0, restSeconds: null }] }),
    ).toThrow('Target sets must be at least 1');
  });

  it('soft-deletes a routine and its exercises', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    ctx.advance();

    deleteRoutine(ctx, id);

    expect(listRoutines(ctx)).toEqual([]);
    expect(getRoutineDetail(ctx, id)).toBeUndefined();
    const rows = ctx.db.select().from(routineExercises).where(eq(routineExercises.routineId, id)).all();
    expect(rows.every((row) => row.deletedAt === ctx.now() && row.updatedAt === ctx.now())).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run src/features/routines`
Expected: FAIL, `Failed to resolve import "./routine-repository"`.

- [ ] **Step 3: Implement**

`apps/mobile/src/features/routines/routine-repository.ts`:

```ts
import { and, asc, eq, isNull, max } from 'drizzle-orm';
import type { Db, RepoContext } from '../../db/context';
import { exercises, routineExercises, routines } from '../../db/schema';

export interface RoutineExerciseInput {
  exerciseId: string;
  targetSets: number;
  restSeconds: number | null;
}

export interface SaveRoutineInput {
  id?: string;
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

export interface RoutineSummary {
  id: string;
  name: string;
  exerciseNames: string[];
}

export interface RoutineExerciseDetail {
  id: string;
  exerciseId: string;
  exerciseName: string;
  position: number;
  targetSets: number;
  restSeconds: number | null;
}

export interface RoutineDetail {
  id: string;
  name: string;
  notes: string | null;
  exercises: RoutineExerciseDetail[];
}

function validate(input: SaveRoutineInput): string {
  const name = input.name.trim();
  if (!name) throw new Error('Routine name is required');
  const ids = input.exercises.map((item) => item.exerciseId);
  if (new Set(ids).size !== ids.length) throw new Error('A routine cannot repeat an exercise');
  if (input.exercises.some((item) => !Number.isInteger(item.targetSets) || item.targetSets < 1)) {
    throw new Error('Target sets must be at least 1');
  }
  return name;
}

function nextRoutinePosition(db: Db): number {
  const current = db.select({ value: max(routines.position) }).from(routines).get()?.value ?? -1;
  return current + 1;
}

export function saveRoutine(ctx: RepoContext, input: SaveRoutineInput): string {
  const name = validate(input);
  const now = ctx.now();
  const routineId = input.id ?? ctx.newId();

  ctx.db.transaction((tx) => {
    if (input.id) {
      tx.update(routines).set({ name, notes: input.notes, updatedAt: now }).where(eq(routines.id, routineId)).run();
      tx.update(routineExercises)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(routineExercises.routineId, routineId), isNull(routineExercises.deletedAt)))
        .run();
    } else {
      tx.insert(routines)
        .values({ id: routineId, name, notes: input.notes, position: nextRoutinePosition(tx), createdAt: now, updatedAt: now })
        .run();
    }

    if (input.exercises.length > 0) {
      tx.insert(routineExercises)
        .values(
          input.exercises.map((item, position) => ({
            id: ctx.newId(),
            routineId,
            exerciseId: item.exerciseId,
            position,
            targetSets: item.targetSets,
            restSeconds: item.restSeconds,
            createdAt: now,
            updatedAt: now,
          })),
        )
        .run();
    }
  });

  return routineId;
}

export function listRoutines({ db }: RepoContext): RoutineSummary[] {
  const rows = db
    .select({ id: routines.id, name: routines.name, exerciseName: exercises.name })
    .from(routines)
    .leftJoin(routineExercises, and(eq(routineExercises.routineId, routines.id), isNull(routineExercises.deletedAt)))
    .leftJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(isNull(routines.deletedAt))
    .orderBy(asc(routines.position), asc(routineExercises.position))
    .all();

  const byId = new Map<string, RoutineSummary>();
  for (const row of rows) {
    const summary = byId.get(row.id) ?? { id: row.id, name: row.name, exerciseNames: [] };
    if (row.exerciseName) summary.exerciseNames.push(row.exerciseName);
    byId.set(row.id, summary);
  }
  return [...byId.values()];
}

export function getRoutineDetail({ db }: RepoContext, id: string): RoutineDetail | undefined {
  const routine = db.select().from(routines).where(and(eq(routines.id, id), isNull(routines.deletedAt))).get();
  if (!routine) return undefined;

  const items = db
    .select({
      id: routineExercises.id,
      exerciseId: routineExercises.exerciseId,
      exerciseName: exercises.name,
      position: routineExercises.position,
      targetSets: routineExercises.targetSets,
      restSeconds: routineExercises.restSeconds,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(and(eq(routineExercises.routineId, id), isNull(routineExercises.deletedAt)))
    .orderBy(asc(routineExercises.position))
    .all();

  return { id: routine.id, name: routine.name, notes: routine.notes, exercises: items };
}

export function deleteRoutine(ctx: RepoContext, id: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    tx.update(routineExercises)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(routineExercises.routineId, id), isNull(routineExercises.deletedAt)))
      .run();
    tx.update(routines).set({ deletedAt: now, updatedAt: now }).where(eq(routines.id, id)).run();
  });
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd apps/mobile && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/src/features/routines
git commit -m "feat(mobile): add routine repository with soft-delete cascade"
```

---

### Task 7: Workout repository

**Files:**
- Create: `apps/mobile/src/features/workouts/workout-repository.ts`
- Test: `apps/mobile/src/features/workouts/workout-repository.test.ts`

**Interfaces:**
- Consumes: `getRoutineDetail`, `saveRoutine` (Task 6), tables and `RepoContext` (Task 5), `PreviousSet` shape `{ weightKg: number; reps: number }` (Task 3)
- Produces:
  - `type SetRow = typeof sets.$inferSelect`
  - `interface WorkoutExerciseDetail { id: string; exerciseId: string; exerciseName: string; equipment: Equipment; position: number; restSeconds: number | null; sets: SetRow[] }`
  - `interface WorkoutDetail { id: string; name: string; routineId: string | null; startedAt: number; finishedAt: number | null; notes: string | null; exercises: WorkoutExerciseDetail[] }`
  - `interface WorkoutListItem { id: string; name: string; startedAt: number; finishedAt: number; exerciseNames: string[] }`
  - `interface SetPatch { weightKg?: number | null; reps?: number | null; type?: SetType }`
  - `interface SetFallback { weightKg: number; reps: number }`
  - `getActiveWorkoutId(ctx): string | undefined`, `startWorkout(ctx, options?: { routineId?: string }): string`, `getWorkoutDetail(ctx, id): WorkoutDetail | undefined`
  - `addExerciseToWorkout(ctx, workoutId, exerciseId): string`, `removeWorkoutExercise(ctx, workoutExerciseId): void`
  - `addSet(ctx, workoutExerciseId): string`, `updateSet(ctx, setId, patch: SetPatch): void`, `completeSet(ctx, setId, fallback?: SetFallback): boolean`, `uncompleteSet(ctx, setId): void`, `removeSet(ctx, setId): void`
  - `finishWorkout(ctx, workoutId): void`, `deleteWorkout(ctx, workoutId): void`, `listFinishedWorkouts(ctx): WorkoutListItem[]`

- [ ] **Step 1: Write the failing tests**

`apps/mobile/src/features/workouts/workout-repository.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { saveRoutine } from '../routines/routine-repository';
import {
  addExerciseToWorkout,
  addSet,
  completeSet,
  deleteWorkout,
  finishWorkout,
  getActiveWorkoutId,
  getWorkoutDetail,
  listFinishedWorkouts,
  removeSet,
  removeWorkoutExercise,
  startWorkout,
  uncompleteSet,
  updateSet,
} from './workout-repository';

describe('workout repository', () => {
  let ctx: TestContext;
  let bench: string;
  let squat: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
    squat = addExercise(ctx, 'Squat');
  });

  function firstSetId(workoutId: string, exerciseIndex = 0): string {
    return getWorkoutDetail(ctx, workoutId)!.exercises[exerciseIndex]!.sets[0]!.id;
  }

  function setById(workoutId: string, setId: string) {
    return getWorkoutDetail(ctx, workoutId)!.exercises.flatMap((exercise) => exercise.sets).find((set) => set.id === setId);
  }

  it('starts an empty workout and marks it active', () => {
    const id = startWorkout(ctx);
    expect(getWorkoutDetail(ctx, id)).toMatchObject({ name: 'Workout', routineId: null, finishedAt: null, exercises: [] });
    expect(getActiveWorkoutId(ctx)).toBe(id);
  });

  it('copies the routine into the workout with empty sets', () => {
    const routineId = saveRoutine(ctx, { name: 'Push', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: 90 }] });

    const id = startWorkout(ctx, { routineId });

    const detail = getWorkoutDetail(ctx, id)!;
    expect(detail).toMatchObject({ name: 'Push', routineId });
    expect(detail.exercises).toHaveLength(1);
    expect(detail.exercises[0]).toMatchObject({ exerciseId: bench, exerciseName: 'Bench Press', restSeconds: 90 });
    expect(detail.exercises[0]!.sets.map((set) => [set.position, set.weightKg, set.reps, set.completedAt])).toEqual([
      [0, null, null, null],
      [1, null, null, null],
      [2, null, null, null],
    ]);
  });

  it('keeps workout history when the routine changes later', () => {
    const routineId = saveRoutine(ctx, { name: 'Push', notes: null, exercises: [{ exerciseId: bench, targetSets: 1, restSeconds: null }] });
    const id = startWorkout(ctx, { routineId });
    completeSet(ctx, firstSetId(id), { weightKg: 80, reps: 8 });
    finishWorkout(ctx, id);

    saveRoutine(ctx, { id: routineId, name: 'Push', notes: null, exercises: [{ exerciseId: squat, targetSets: 1, restSeconds: null }] });

    expect(getWorkoutDetail(ctx, id)!.exercises.map((exercise) => exercise.exerciseName)).toEqual(['Bench Press']);
  });

  it('refuses to start a second workout', () => {
    startWorkout(ctx);
    expect(() => startWorkout(ctx)).toThrow('A workout is already in progress');
  });

  it('adds an exercise with one empty set and refuses duplicates', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    expect(getWorkoutDetail(ctx, id)!.exercises[0]!.sets).toHaveLength(1);
    expect(() => addExerciseToWorkout(ctx, id, bench)).toThrow('Exercise is already in this workout');
  });

  it('appends sets with increasing positions', () => {
    const id = startWorkout(ctx);
    const workoutExerciseId = addExerciseToWorkout(ctx, id, bench);
    addSet(ctx, workoutExerciseId);
    expect(getWorkoutDetail(ctx, id)!.exercises[0]!.sets.map((set) => set.position)).toEqual([0, 1]);
  });

  it('updates set values and type, stamping updated_at', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    ctx.advance();

    updateSet(ctx, setId, { weightKg: 82.5, reps: 8, type: 'drop' });

    expect(setById(id, setId)).toMatchObject({ weightKg: 82.5, reps: 8, type: 'drop', updatedAt: ctx.now() });
  });

  it('rejects invalid set values', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    expect(() => updateSet(ctx, setId, { weightKg: -1 })).toThrow('Weight must be zero or more');
    expect(() => updateSet(ctx, setId, { reps: 2.5 })).toThrow('Reps must be a whole number of zero or more');
  });

  it('keeps typed values over the previous fallback when completing', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    updateSet(ctx, setId, { weightKg: 80, reps: 6 });

    expect(completeSet(ctx, setId, { weightKg: 100, reps: 10 })).toBe(true);

    expect(setById(id, setId)).toMatchObject({ weightKg: 80, reps: 6, completedAt: ctx.now() });
  });

  it('fills empty fields from the previous fallback when completing', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);

    completeSet(ctx, setId, { weightKg: 80, reps: 8 });

    expect(setById(id, setId)).toMatchObject({ weightKg: 80, reps: 8 });
  });

  it('defaults weight to zero and refuses to complete a set without reps', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);

    expect(completeSet(ctx, setId)).toBe(false);
    expect(setById(id, setId)?.completedAt).toBeNull();

    updateSet(ctx, setId, { reps: 10 });
    expect(completeSet(ctx, setId)).toBe(true);
    expect(setById(id, setId)).toMatchObject({ weightKg: 0, reps: 10 });
  });

  it('marks a set as not done again', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    completeSet(ctx, setId, { weightKg: 80, reps: 8 });

    uncompleteSet(ctx, setId);

    expect(setById(id, setId)?.completedAt).toBeNull();
  });

  it('removes sets and exercises', () => {
    const id = startWorkout(ctx);
    const benchEntry = addExerciseToWorkout(ctx, id, bench);
    addExerciseToWorkout(ctx, id, squat);

    removeSet(ctx, firstSetId(id));
    removeWorkoutExercise(ctx, benchEntry);

    expect(getWorkoutDetail(ctx, id)!.exercises.map((exercise) => exercise.exerciseName)).toEqual(['Squat']);
  });

  it('finishing removes unchecked sets and exercises left empty', () => {
    const id = startWorkout(ctx);
    const benchEntry = addExerciseToWorkout(ctx, id, bench);
    addSet(ctx, benchEntry);
    addExerciseToWorkout(ctx, id, squat);
    completeSet(ctx, firstSetId(id), { weightKg: 80, reps: 8 });
    ctx.advance(60_000);

    finishWorkout(ctx, id);

    const detail = getWorkoutDetail(ctx, id)!;
    expect(detail.finishedAt).toBe(ctx.now());
    expect(detail.exercises.map((exercise) => [exercise.exerciseName, exercise.sets.length])).toEqual([['Bench Press', 1]]);
    expect(getActiveWorkoutId(ctx)).toBeUndefined();
  });

  it('deleting a workout hides it and frees the active slot', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);

    deleteWorkout(ctx, id);

    expect(getWorkoutDetail(ctx, id)).toBeUndefined();
    expect(getActiveWorkoutId(ctx)).toBeUndefined();
  });

  it('lists finished workouts newest first with exercise names', () => {
    const first = startWorkout(ctx);
    addExerciseToWorkout(ctx, first, bench);
    completeSet(ctx, firstSetId(first), { weightKg: 80, reps: 8 });
    finishWorkout(ctx, first);
    ctx.advance(86_400_000);
    const second = startWorkout(ctx);
    addExerciseToWorkout(ctx, second, squat);
    completeSet(ctx, firstSetId(second), { weightKg: 100, reps: 5 });
    finishWorkout(ctx, second);
    startWorkout(ctx);

    expect(listFinishedWorkouts(ctx).map((item) => [item.id, item.exerciseNames])).toEqual([
      [second, ['Squat']],
      [first, ['Bench Press']],
    ]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run src/features/workouts`
Expected: FAIL, `Failed to resolve import "./workout-repository"`.

- [ ] **Step 3: Implement**

`apps/mobile/src/features/workouts/workout-repository.ts`:

```ts
import type { SetType } from '@workout/domain';
import { and, asc, desc, eq, inArray, isNotNull, isNull, max } from 'drizzle-orm';
import type { Db, RepoContext } from '../../db/context';
import { exercises, sets, workoutExercises, workouts, type Equipment } from '../../db/schema';
import { getRoutineDetail } from '../routines/routine-repository';

export type SetRow = typeof sets.$inferSelect;

export interface WorkoutExerciseDetail {
  id: string;
  exerciseId: string;
  exerciseName: string;
  equipment: Equipment;
  position: number;
  restSeconds: number | null;
  sets: SetRow[];
}

export interface WorkoutDetail {
  id: string;
  name: string;
  routineId: string | null;
  startedAt: number;
  finishedAt: number | null;
  notes: string | null;
  exercises: WorkoutExerciseDetail[];
}

export interface WorkoutListItem {
  id: string;
  name: string;
  startedAt: number;
  finishedAt: number;
  exerciseNames: string[];
}

export interface SetPatch {
  weightKg?: number | null;
  reps?: number | null;
  type?: SetType;
}

export interface SetFallback {
  weightKg: number;
  reps: number;
}

function emptySet(id: string, workoutExerciseId: string, position: number, now: number): SetRow {
  return {
    id,
    workoutExerciseId,
    position,
    weightKg: null,
    reps: null,
    type: 'normal',
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

function nextExercisePosition(db: Db, workoutId: string): number {
  const current = db
    .select({ value: max(workoutExercises.position) })
    .from(workoutExercises)
    .where(eq(workoutExercises.workoutId, workoutId))
    .get()?.value;
  return (current ?? -1) + 1;
}

function nextSetPosition(db: Db, workoutExerciseId: string): number {
  const current = db
    .select({ value: max(sets.position) })
    .from(sets)
    .where(eq(sets.workoutExerciseId, workoutExerciseId))
    .get()?.value;
  return (current ?? -1) + 1;
}

function liveExerciseIds(db: Db, workoutId: string): string[] {
  return db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(workoutExercises.deletedAt)))
    .all()
    .map((row) => row.id);
}

function validatePatch(patch: SetPatch): void {
  if (patch.weightKg != null && !(Number.isFinite(patch.weightKg) && patch.weightKg >= 0)) {
    throw new Error('Weight must be zero or more');
  }
  if (patch.reps != null && !(Number.isInteger(patch.reps) && patch.reps >= 0)) {
    throw new Error('Reps must be a whole number of zero or more');
  }
}

export function getActiveWorkoutId({ db }: RepoContext): string | undefined {
  return db
    .select({ id: workouts.id })
    .from(workouts)
    .where(and(isNull(workouts.finishedAt), isNull(workouts.deletedAt)))
    .get()?.id;
}

export function startWorkout(ctx: RepoContext, options: { routineId?: string } = {}): string {
  if (getActiveWorkoutId(ctx)) throw new Error('A workout is already in progress');
  const routine = options.routineId ? getRoutineDetail(ctx, options.routineId) : undefined;
  if (options.routineId && !routine) throw new Error('Routine not found');

  const now = ctx.now();
  const workoutId = ctx.newId();
  ctx.db.transaction((tx) => {
    tx.insert(workouts)
      .values({
        id: workoutId,
        routineId: routine?.id ?? null,
        name: routine?.name ?? 'Workout',
        startedAt: now,
        finishedAt: null,
        notes: null,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    routine?.exercises.forEach((item, position) => {
      const workoutExerciseId = ctx.newId();
      tx.insert(workoutExercises)
        .values({
          id: workoutExerciseId,
          workoutId,
          exerciseId: item.exerciseId,
          position,
          restSeconds: item.restSeconds,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      tx.insert(sets)
        .values(Array.from({ length: item.targetSets }, (_, setPosition) => emptySet(ctx.newId(), workoutExerciseId, setPosition, now)))
        .run();
    });
  });
  return workoutId;
}

export function getWorkoutDetail({ db }: RepoContext, workoutId: string): WorkoutDetail | undefined {
  const workout = db.select().from(workouts).where(and(eq(workouts.id, workoutId), isNull(workouts.deletedAt))).get();
  if (!workout) return undefined;

  const exerciseRows = db
    .select({
      id: workoutExercises.id,
      exerciseId: workoutExercises.exerciseId,
      exerciseName: exercises.name,
      equipment: exercises.equipment,
      position: workoutExercises.position,
      restSeconds: workoutExercises.restSeconds,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(workoutExercises.deletedAt)))
    .orderBy(asc(workoutExercises.position))
    .all();

  const exerciseIds = exerciseRows.map((row) => row.id);
  const setRows =
    exerciseIds.length === 0
      ? []
      : db
          .select()
          .from(sets)
          .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
          .orderBy(asc(sets.position))
          .all();

  return {
    id: workout.id,
    name: workout.name,
    routineId: workout.routineId,
    startedAt: workout.startedAt,
    finishedAt: workout.finishedAt,
    notes: workout.notes,
    exercises: exerciseRows.map((row) => ({ ...row, sets: setRows.filter((set) => set.workoutExerciseId === row.id) })),
  };
}

export function addExerciseToWorkout(ctx: RepoContext, workoutId: string, exerciseId: string): string {
  const existing = ctx.db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(
      and(
        eq(workoutExercises.workoutId, workoutId),
        eq(workoutExercises.exerciseId, exerciseId),
        isNull(workoutExercises.deletedAt),
      ),
    )
    .get();
  if (existing) throw new Error('Exercise is already in this workout');

  const now = ctx.now();
  const id = ctx.newId();
  ctx.db.transaction((tx) => {
    tx.insert(workoutExercises)
      .values({
        id,
        workoutId,
        exerciseId,
        position: nextExercisePosition(tx, workoutId),
        restSeconds: null,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    tx.insert(sets).values(emptySet(ctx.newId(), id, 0, now)).run();
  });
  return id;
}

export function removeWorkoutExercise(ctx: RepoContext, workoutExerciseId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    tx.update(sets)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(sets.workoutExerciseId, workoutExerciseId), isNull(sets.deletedAt)))
      .run();
    tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(eq(workoutExercises.id, workoutExerciseId)).run();
  });
}

export function addSet(ctx: RepoContext, workoutExerciseId: string): string {
  const id = ctx.newId();
  ctx.db
    .insert(sets)
    .values(emptySet(id, workoutExerciseId, nextSetPosition(ctx.db, workoutExerciseId), ctx.now()))
    .run();
  return id;
}

export function updateSet(ctx: RepoContext, setId: string, patch: SetPatch): void {
  validatePatch(patch);
  ctx.db.update(sets).set({ ...patch, updatedAt: ctx.now() }).where(eq(sets.id, setId)).run();
}

export function completeSet(ctx: RepoContext, setId: string, fallback?: SetFallback): boolean {
  const set = ctx.db.select().from(sets).where(eq(sets.id, setId)).get();
  if (!set) throw new Error('Set not found');
  const reps = set.reps ?? fallback?.reps ?? null;
  if (reps === null || reps < 1) return false;
  const weightKg = set.weightKg ?? fallback?.weightKg ?? 0;
  const now = ctx.now();
  ctx.db.update(sets).set({ reps, weightKg, completedAt: now, updatedAt: now }).where(eq(sets.id, setId)).run();
  return true;
}

export function uncompleteSet(ctx: RepoContext, setId: string): void {
  ctx.db.update(sets).set({ completedAt: null, updatedAt: ctx.now() }).where(eq(sets.id, setId)).run();
}

export function removeSet(ctx: RepoContext, setId: string): void {
  const now = ctx.now();
  ctx.db.update(sets).set({ deletedAt: now, updatedAt: now }).where(eq(sets.id, setId)).run();
}

export function finishWorkout(ctx: RepoContext, workoutId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    const exerciseIds = liveExerciseIds(tx, workoutId);
    if (exerciseIds.length > 0) {
      tx.update(sets)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.completedAt), isNull(sets.deletedAt)))
        .run();
      const withSets = new Set(
        tx
          .select({ id: sets.workoutExerciseId })
          .from(sets)
          .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
          .all()
          .map((row) => row.id),
      );
      const empty = exerciseIds.filter((id) => !withSets.has(id));
      if (empty.length > 0) {
        tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(inArray(workoutExercises.id, empty)).run();
      }
    }
    tx.update(workouts).set({ finishedAt: now, updatedAt: now }).where(eq(workouts.id, workoutId)).run();
  });
}

export function deleteWorkout(ctx: RepoContext, workoutId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    const exerciseIds = liveExerciseIds(tx, workoutId);
    if (exerciseIds.length > 0) {
      tx.update(sets)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
        .run();
      tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(inArray(workoutExercises.id, exerciseIds)).run();
    }
    tx.update(workouts).set({ deletedAt: now, updatedAt: now }).where(eq(workouts.id, workoutId)).run();
  });
}

export function listFinishedWorkouts({ db }: RepoContext): WorkoutListItem[] {
  const rows = db
    .select({
      id: workouts.id,
      name: workouts.name,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      exerciseName: exercises.name,
    })
    .from(workouts)
    .leftJoin(workoutExercises, and(eq(workoutExercises.workoutId, workouts.id), isNull(workoutExercises.deletedAt)))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(and(isNotNull(workouts.finishedAt), isNull(workouts.deletedAt)))
    .orderBy(desc(workouts.startedAt), asc(workoutExercises.position))
    .all();

  const byId = new Map<string, WorkoutListItem>();
  for (const row of rows) {
    const item = byId.get(row.id) ?? {
      id: row.id,
      name: row.name,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt ?? row.startedAt,
      exerciseNames: [],
    };
    if (row.exerciseName) item.exerciseNames.push(row.exerciseName);
    byId.set(row.id, item);
  }
  return [...byId.values()];
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `cd apps/mobile && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/src/features/workouts
git commit -m "feat(mobile): add workout repository for live logging and history"
```

---

### Task 8: Exercise history, previous sets, workout summary, settings

**Files:**
- Create: `apps/mobile/src/features/exercises/exercise-history.ts`
- Create: `apps/mobile/src/features/workouts/workout-summary.ts`
- Create: `apps/mobile/src/features/settings/settings-repository.ts`
- Modify: `apps/mobile/test/fixtures.ts`
- Test: `apps/mobile/src/features/exercises/exercise-history.test.ts`, `apps/mobile/src/features/workouts/workout-summary.test.ts`, `apps/mobile/src/features/settings/settings-repository.test.ts`

**Interfaces:**
- Consumes: domain `ExerciseSession`, `findPreviousSets`, `detectNewRecords`, `totalVolume`, `RecordKind`, `PreviousSet` (Tasks 1–3); workout repository (Task 7)
- Produces:
  - `getExerciseSessions(ctx, exerciseId): ExerciseSession[]` (oldest first, finished and unfinished, deleted rows excluded)
  - `getPreviousSets(ctx, exerciseId, before: { workoutId: string; startedAt: number }): PreviousSet[]`
  - `interface NewRecordEntry { exerciseId: string; exerciseName: string; kinds: RecordKind[] }`
  - `interface WorkoutSummary { workoutId: string; name: string; durationMs: number; totalVolume: number; completedSets: number; newRecords: NewRecordEntry[] }`
  - `getWorkoutSummary(ctx, workoutId): WorkoutSummary | undefined`
  - `getSetting(ctx, key): string | undefined`, `setSetting(ctx, key, value): void`, `deleteSetting(ctx, key): void`
  - `DEFAULT_REST_SECONDS = 120`, `MIN_REST_SECONDS = 15`, `MAX_REST_SECONDS = 600`, `getDefaultRestSeconds(ctx): number`, `setDefaultRestSeconds(ctx, seconds): void`
  - Fixture `logWorkout(ctx: TestContext, entries: LoggedEntry[]): string`

- [ ] **Step 1: Add the `logWorkout` fixture**

Replace `apps/mobile/test/fixtures.ts`:

```ts
import type { SetType } from '@workout/domain';
import type { RepoContext } from '../src/db/context';
import type { Equipment } from '../src/db/schema';
import { createExercise } from '../src/features/exercises/exercise-repository';
import {
  addExerciseToWorkout,
  addSet,
  completeSet,
  finishWorkout,
  getWorkoutDetail,
  startWorkout,
  updateSet,
} from '../src/features/workouts/workout-repository';
import type { TestContext } from './test-context';

export interface LoggedEntry {
  exerciseId: string;
  sets: { weightKg: number; reps: number; type?: SetType }[];
}

export function addExercise(ctx: RepoContext, name: string, equipment: Equipment = 'barbell'): string {
  return createExercise(ctx, { name, equipment, muscleGroup: 'Test' }).id;
}

export function logWorkout(ctx: TestContext, entries: LoggedEntry[]): string {
  const workoutId = startWorkout(ctx);
  for (const entry of entries) {
    const workoutExerciseId = addExerciseToWorkout(ctx, workoutId, entry.exerciseId);
    const firstSetId = getWorkoutDetail(ctx, workoutId)!.exercises.find((exercise) => exercise.id === workoutExerciseId)!.sets[0]!.id;
    entry.sets.forEach((set, index) => {
      const setId = index === 0 ? firstSetId : addSet(ctx, workoutExerciseId);
      updateSet(ctx, setId, { weightKg: set.weightKg, reps: set.reps, type: set.type ?? 'normal' });
      completeSet(ctx, setId);
    });
  }
  ctx.advance(60_000);
  finishWorkout(ctx, workoutId);
  ctx.advance(86_400_000);
  return workoutId;
}
```

- [ ] **Step 2: Write the failing tests**

`apps/mobile/src/features/exercises/exercise-history.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, logWorkout } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { deleteWorkout, getWorkoutDetail, startWorkout, updateSet } from '../workouts/workout-repository';
import { getExerciseSessions, getPreviousSets } from './exercise-history';

describe('exercise history', () => {
  let ctx: TestContext;
  let bench: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
  });

  it('returns one session per workout with the exercise, oldest first', () => {
    const first = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const second = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 40, reps: 10, type: 'warmup' }, { weightKg: 85, reps: 6 }] }]);

    const sessions = getExerciseSessions(ctx, bench);

    expect(sessions.map((session) => session.workoutId)).toEqual([first, second]);
    expect(sessions[1]!.sets).toEqual([
      expect.objectContaining({ position: 0, weightKg: 40, reps: 10, type: 'warmup' }),
      expect.objectContaining({ position: 1, weightKg: 85, reps: 6, type: 'normal' }),
    ]);
  });

  it('excludes deleted workouts', () => {
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    deleteWorkout(ctx, id);
    expect(getExerciseSessions(ctx, bench)).toEqual([]);
  });

  it('reflects edits to past sets', () => {
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const setId = getWorkoutDetail(ctx, id)!.exercises[0]!.sets[0]!.id;

    updateSet(ctx, setId, { weightKg: 90 });

    expect(getExerciseSessions(ctx, bench)[0]!.sets[0]!.weightKg).toBe(90);
  });

  it('finds previous sets from the latest earlier workout', () => {
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 70, reps: 8 }] }]);
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }, { weightKg: 80, reps: 7 }] }]);
    const active = startWorkout(ctx);
    const { startedAt } = getWorkoutDetail(ctx, active)!;

    expect(getPreviousSets(ctx, bench, { workoutId: active, startedAt })).toEqual([
      { weightKg: 80, reps: 8 },
      { weightKg: 80, reps: 7 },
    ]);
  });

  it('ignores later workouts when editing an older one', () => {
    const older = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 70, reps: 8 }] }]);
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const { startedAt } = getWorkoutDetail(ctx, older)!;

    expect(getPreviousSets(ctx, bench, { workoutId: older, startedAt })).toEqual([]);
  });
});
```

`apps/mobile/src/features/workouts/workout-summary.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, logWorkout } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { startWorkout } from './workout-repository';
import { getWorkoutSummary } from './workout-summary';

describe('getWorkoutSummary', () => {
  let ctx: TestContext;
  let bench: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
  });

  it('summarizes duration, volume, completed sets and new records', () => {
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 100, reps: 5 }] }]);
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 60, reps: 10, type: 'warmup' }, { weightKg: 105, reps: 5 }] }]);

    expect(getWorkoutSummary(ctx, id)).toEqual({
      workoutId: id,
      name: 'Workout',
      durationMs: 60_000,
      totalVolume: 525,
      completedSets: 2,
      newRecords: [{ exerciseId: bench, exerciseName: 'Bench Press', kinds: ['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume'] }],
    });
  });

  it('returns undefined for an unfinished workout', () => {
    expect(getWorkoutSummary(ctx, startWorkout(ctx))).toBeUndefined();
  });
});
```

`apps/mobile/src/features/settings/settings-repository.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { deleteSetting, getDefaultRestSeconds, getSetting, setDefaultRestSeconds, setSetting } from './settings-repository';

describe('settings repository', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('stores, overwrites and deletes values', () => {
    setSetting(ctx, 'k', 'a');
    setSetting(ctx, 'k', 'b');
    expect(getSetting(ctx, 'k')).toBe('b');
    deleteSetting(ctx, 'k');
    expect(getSetting(ctx, 'k')).toBeUndefined();
  });

  it('defaults rest time to 120 seconds', () => {
    expect(getDefaultRestSeconds(ctx)).toBe(120);
  });

  it('stores the default rest time', () => {
    setDefaultRestSeconds(ctx, 90);
    expect(getDefaultRestSeconds(ctx)).toBe(90);
  });

  it('rejects rest times outside 15 to 600 seconds', () => {
    expect(() => setDefaultRestSeconds(ctx, 10)).toThrow('Rest time must be between 15 and 600 seconds');
    expect(() => setDefaultRestSeconds(ctx, 601)).toThrow('Rest time must be between 15 and 600 seconds');
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run`
Expected: FAIL on the three new imports.

- [ ] **Step 4: Implement**

`apps/mobile/src/features/exercises/exercise-history.ts`:

```ts
import { findPreviousSets, type ExerciseSession, type PreviousSet } from '@workout/domain';
import { and, asc, eq, isNull } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { sets, workoutExercises, workouts } from '../../db/schema';

export function getExerciseSessions({ db }: RepoContext, exerciseId: string): ExerciseSession[] {
  const rows = db
    .select({
      workoutExerciseId: workoutExercises.id,
      workoutId: workouts.id,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      position: sets.position,
      weightKg: sets.weightKg,
      reps: sets.reps,
      type: sets.type,
      completedAt: sets.completedAt,
    })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .leftJoin(sets, and(eq(sets.workoutExerciseId, workoutExercises.id), isNull(sets.deletedAt)))
    .where(and(eq(workoutExercises.exerciseId, exerciseId), isNull(workoutExercises.deletedAt), isNull(workouts.deletedAt)))
    .orderBy(asc(workouts.startedAt), asc(sets.position))
    .all();

  const sessions = new Map<string, ExerciseSession>();
  for (const row of rows) {
    const session = sessions.get(row.workoutExerciseId) ?? {
      workoutId: row.workoutId,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
      sets: [],
    };
    if (row.position !== null && row.type !== null) {
      session.sets.push({ position: row.position, weightKg: row.weightKg, reps: row.reps, type: row.type, completedAt: row.completedAt });
    }
    sessions.set(row.workoutExerciseId, session);
  }
  return [...sessions.values()];
}

export function getPreviousSets(
  ctx: RepoContext,
  exerciseId: string,
  before: { workoutId: string; startedAt: number },
): PreviousSet[] {
  const earlier = getExerciseSessions(ctx, exerciseId).filter(
    (session) => session.workoutId !== before.workoutId && session.startedAt < before.startedAt,
  );
  return findPreviousSets(earlier);
}
```

`apps/mobile/src/features/workouts/workout-summary.ts`:

```ts
import { detectNewRecords, totalVolume, type ExerciseSession, type RecordKind } from '@workout/domain';
import type { RepoContext } from '../../db/context';
import { getExerciseSessions } from '../exercises/exercise-history';
import { getWorkoutDetail } from './workout-repository';

export interface NewRecordEntry {
  exerciseId: string;
  exerciseName: string;
  kinds: RecordKind[];
}

export interface WorkoutSummary {
  workoutId: string;
  name: string;
  durationMs: number;
  totalVolume: number;
  completedSets: number;
  newRecords: NewRecordEntry[];
}

export function getWorkoutSummary(ctx: RepoContext, workoutId: string): WorkoutSummary | undefined {
  const workout = getWorkoutDetail(ctx, workoutId);
  if (!workout || workout.finishedAt === null) return undefined;

  const currentSessions: ExerciseSession[] = [];
  const newRecords: NewRecordEntry[] = [];
  for (const exercise of workout.exercises) {
    const sessions = getExerciseSessions(ctx, exercise.exerciseId);
    const current = sessions.find((session) => session.workoutId === workoutId);
    if (!current) continue;
    currentSessions.push(current);
    const earlier = sessions.filter((session) => session.workoutId !== workoutId && session.startedAt < workout.startedAt);
    const kinds = detectNewRecords(current, earlier);
    if (kinds.length > 0) newRecords.push({ exerciseId: exercise.exerciseId, exerciseName: exercise.exerciseName, kinds });
  }

  return {
    workoutId,
    name: workout.name,
    durationMs: workout.finishedAt - workout.startedAt,
    totalVolume: totalVolume(currentSessions),
    completedSets: workout.exercises.flatMap((exercise) => exercise.sets).filter((set) => set.completedAt !== null).length,
    newRecords,
  };
}
```

`apps/mobile/src/features/settings/settings-repository.ts`:

```ts
import { eq } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { settings } from '../../db/schema';

export const DEFAULT_REST_SECONDS = 120;
export const MIN_REST_SECONDS = 15;
export const MAX_REST_SECONDS = 600;
const DEFAULT_REST_KEY = 'default_rest_seconds';

export function getSetting({ db }: RepoContext, key: string): string | undefined {
  return db.select().from(settings).where(eq(settings.key, key)).get()?.value;
}

export function setSetting({ db }: RepoContext, key: string, value: string): void {
  db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } }).run();
}

export function deleteSetting({ db }: RepoContext, key: string): void {
  db.delete(settings).where(eq(settings.key, key)).run();
}

export function getDefaultRestSeconds(ctx: RepoContext): number {
  const stored = Number(getSetting(ctx, DEFAULT_REST_KEY));
  return Number.isInteger(stored) && stored >= MIN_REST_SECONDS && stored <= MAX_REST_SECONDS ? stored : DEFAULT_REST_SECONDS;
}

export function setDefaultRestSeconds(ctx: RepoContext, seconds: number): void {
  if (!Number.isInteger(seconds) || seconds < MIN_REST_SECONDS || seconds > MAX_REST_SECONDS) {
    throw new Error(`Rest time must be between ${MIN_REST_SECONDS} and ${MAX_REST_SECONDS} seconds`);
  }
  setSetting(ctx, DEFAULT_REST_KEY, String(seconds));
}
```

- [ ] **Step 5: Run tests and typecheck**

Run: `cd apps/mobile && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/mobile/test apps/mobile/src/features
git commit -m "feat(mobile): add exercise history, workout summary and settings repository"
```

---

### Task 9: Rest timer

**Files:**
- Create: `apps/mobile/src/features/rest-timer/rest-timer.ts`, `rest-timer-storage.ts`, `rest-timer-notifications.ts`, `rest-timer-store.ts`, `use-rest-timer.ts`
- Create: `apps/mobile/src/db/client.ts`
- Test: `apps/mobile/src/features/rest-timer/rest-timer.test.ts`, `apps/mobile/src/features/rest-timer/rest-timer-storage.test.ts`

**Interfaces:**
- Consumes: `getSetting`, `setSetting`, `deleteSetting` (Task 8)
- Produces:
  - `interface RestTimer { endsAt: number; durationSeconds: number }`
  - `startRestTimer(durationSeconds, now): RestTimer`, `remainingSeconds(timer: RestTimer | null, now): number`, `adjustRestTimer(timer, deltaSeconds, now): RestTimer | null`
  - `loadRestTimer(ctx, now): RestTimer | null`, `saveRestTimer(ctx, timer: RestTimer | null): void`
  - `setupRestTimerNotifications(): Promise<boolean>`, `scheduleRestEnd(endsAt: number): Promise<void>`, `cancelRestEnd(): Promise<void>`
  - `restTimerStore` with `get`, `subscribe`, `hydrate()`, `start(durationSeconds)`, `adjust(deltaSeconds)`, `skip()`, `finish()`
  - `useRestTimer(): { timer: RestTimer | null; remaining: number; start; adjust; skip }`
  - `db` (Expo Drizzle database) and `appContext: RepoContext` from `src/db/client.ts`

- [ ] **Step 1: Write the failing tests**

`apps/mobile/src/features/rest-timer/rest-timer.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { adjustRestTimer, remainingSeconds, startRestTimer } from './rest-timer';

describe('rest timer', () => {
  it('starts a timer ending after the duration', () => {
    expect(startRestTimer(90, 1_000)).toEqual({ endsAt: 91_000, durationSeconds: 90 });
  });

  it('reports remaining seconds rounded up', () => {
    const timer = startRestTimer(90, 1_000);
    expect(remainingSeconds(timer, 1_500)).toBe(90);
    expect(remainingSeconds(timer, 90_001)).toBe(1);
  });

  it('reports zero without a timer or after the end', () => {
    expect(remainingSeconds(null, 0)).toBe(0);
    expect(remainingSeconds(startRestTimer(10, 0), 20_000)).toBe(0);
  });

  it('extends and shortens a running timer', () => {
    const timer = startRestTimer(90, 0);
    expect(adjustRestTimer(timer, 15, 0)).toEqual({ endsAt: 105_000, durationSeconds: 105 });
    expect(adjustRestTimer(timer, -15, 0)).toEqual({ endsAt: 75_000, durationSeconds: 75 });
  });

  it('ends the timer when shortened past now', () => {
    expect(adjustRestTimer(startRestTimer(10, 0), -15, 0)).toBeNull();
  });
});
```

`apps/mobile/src/features/rest-timer/rest-timer-storage.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { setSetting } from '../settings/settings-repository';
import { loadRestTimer, saveRestTimer } from './rest-timer-storage';

describe('rest timer storage', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('restores a running timer after a restart', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    expect(loadRestTimer(ctx, 5_000)).toEqual({ endsAt: 10_000, durationSeconds: 90 });
  });

  it('drops a timer that expired while the app was closed', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    expect(loadRestTimer(ctx, 10_000)).toBeNull();
  });

  it('returns null after clearing', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    saveRestTimer(ctx, null);
    expect(loadRestTimer(ctx, 0)).toBeNull();
  });

  it('ignores corrupted data', () => {
    setSetting(ctx, 'rest_timer', '{not json');
    expect(loadRestTimer(ctx, 0)).toBeNull();
    setSetting(ctx, 'rest_timer', '{"endsAt":"soon"}');
    expect(loadRestTimer(ctx, 0)).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run src/features/rest-timer`
Expected: FAIL, missing `./rest-timer` and `./rest-timer-storage`.

- [ ] **Step 3: Implement the pure timer and storage**

`apps/mobile/src/features/rest-timer/rest-timer.ts`:

```ts
export interface RestTimer {
  endsAt: number;
  durationSeconds: number;
}

export function startRestTimer(durationSeconds: number, now: number): RestTimer {
  return { endsAt: now + durationSeconds * 1_000, durationSeconds };
}

export function remainingSeconds(timer: RestTimer | null, now: number): number {
  if (!timer) return 0;
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1_000));
}

export function adjustRestTimer(timer: RestTimer, deltaSeconds: number, now: number): RestTimer | null {
  const endsAt = timer.endsAt + deltaSeconds * 1_000;
  if (endsAt <= now) return null;
  return { endsAt, durationSeconds: Math.max(1, timer.durationSeconds + deltaSeconds) };
}
```

`apps/mobile/src/features/rest-timer/rest-timer-storage.ts`:

```ts
import type { RepoContext } from '../../db/context';
import { deleteSetting, getSetting, setSetting } from '../settings/settings-repository';
import type { RestTimer } from './rest-timer';

const REST_TIMER_KEY = 'rest_timer';

function parse(raw: string): RestTimer | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const { endsAt, durationSeconds } = value as Record<string, unknown>;
    return typeof endsAt === 'number' && typeof durationSeconds === 'number' ? { endsAt, durationSeconds } : null;
  } catch {
    return null;
  }
}

export function loadRestTimer(ctx: RepoContext, now: number): RestTimer | null {
  const raw = getSetting(ctx, REST_TIMER_KEY);
  const timer = raw ? parse(raw) : null;
  return timer && timer.endsAt > now ? timer : null;
}

export function saveRestTimer(ctx: RepoContext, timer: RestTimer | null): void {
  if (timer) setSetting(ctx, REST_TIMER_KEY, JSON.stringify(timer));
  else deleteSetting(ctx, REST_TIMER_KEY);
}
```

- [ ] **Step 4: Run tests**

Run: `cd apps/mobile && bunx vitest run src/features/rest-timer`
Expected: PASS.

- [ ] **Step 5: Add the device database client**

`apps/mobile/src/db/client.ts`:

```ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { randomUUID } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';
import type { RepoContext } from './context';
import * as schema from './schema';

const sqlite = openDatabaseSync('workout.db');
sqlite.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(sqlite, { schema });

export const appContext: RepoContext = { db, now: Date.now, newId: randomUUID };
```

- [ ] **Step 6: Add notifications, the store and the hook**

`apps/mobile/src/features/rest-timer/rest-timer-notifications.ts`:

```ts
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'rest-timer';
const NOTIFICATION_ID = 'rest-timer';

export async function setupRestTimerNotifications(): Promise<boolean> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Rest timer',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400],
    sound: 'default',
  });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function scheduleRestEnd(endsAt: number): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_ID,
      content: { title: 'Rest is over', body: 'Time for your next set' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round((endsAt - Date.now()) / 1_000)),
        channelId: CHANNEL_ID,
      },
    });
  } catch (error) {
    console.warn('Rest timer notification could not be scheduled', error);
  }
}

export async function cancelRestEnd(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  } catch (error) {
    console.warn('Rest timer notification could not be cancelled', error);
  }
}
```

`apps/mobile/src/features/rest-timer/rest-timer-store.ts`:

```ts
import { appContext } from '../../db/client';
import { adjustRestTimer, startRestTimer, type RestTimer } from './rest-timer';
import { cancelRestEnd, scheduleRestEnd } from './rest-timer-notifications';
import { loadRestTimer, saveRestTimer } from './rest-timer-storage';

let current: RestTimer | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function set(next: RestTimer | null): void {
  current = next;
  saveRestTimer(appContext, next);
  emit();
}

export const restTimerStore = {
  get: (): RestTimer | null => current,
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  hydrate(): void {
    current = loadRestTimer(appContext, Date.now());
    emit();
  },
  async start(durationSeconds: number): Promise<void> {
    const timer = startRestTimer(durationSeconds, Date.now());
    set(timer);
    await scheduleRestEnd(timer.endsAt);
  },
  async adjust(deltaSeconds: number): Promise<void> {
    if (!current) return;
    const next = adjustRestTimer(current, deltaSeconds, Date.now());
    set(next);
    if (next) await scheduleRestEnd(next.endsAt);
    else await cancelRestEnd();
  },
  async skip(): Promise<void> {
    set(null);
    await cancelRestEnd();
  },
  finish(): void {
    set(null);
  },
};
```

`apps/mobile/src/features/rest-timer/use-rest-timer.ts`:

```ts
import { useEffect, useState, useSyncExternalStore } from 'react';
import { remainingSeconds } from './rest-timer';
import { restTimerStore } from './rest-timer-store';

export function useRestTimer() {
  const timer = useSyncExternalStore(restTimerStore.subscribe, restTimerStore.get);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!timer) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timer]);

  const remaining = remainingSeconds(timer, now);

  useEffect(() => {
    if (timer && remaining === 0) restTimerStore.finish();
  }, [timer, remaining]);

  return { timer, remaining, start: restTimerStore.start, adjust: restTimerStore.adjust, skip: restTimerStore.skip };
}
```

- [ ] **Step 7: Run tests and typecheck**

Run: `cd apps/mobile && bunx vitest run && bunx tsc --noEmit`
Expected: all PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile/src
git commit -m "feat(mobile): add persistent rest timer with local notification"
```

---

### Task 10: App shell, UI kit, input parsing, tabs and settings screen

**Files:**
- Create: `apps/mobile/src/db/db-changes.ts`, `use-query.ts`, `attempt-mutation.ts`
- Create: `apps/mobile/src/ui/theme.ts`, `format.ts`, `show-error.ts`, `button.tsx`, `text-field.tsx`, `stepper.tsx`, `segmented-control.tsx`, `empty-state.tsx`
- Create: `apps/mobile/src/features/workouts/set-input.ts`
- Create: `apps/mobile/app/(tabs)/_layout.tsx`, `index.tsx`, `history.tsx`, `exercises.tsx`, `settings.tsx`
- Modify: `apps/mobile/app/_layout.tsx`
- Delete: `apps/mobile/app/index.tsx`
- Test: `apps/mobile/src/ui/format.test.ts`, `apps/mobile/src/features/workouts/set-input.test.ts`

**Interfaces:**
- Consumes: `appContext`, `db` (Task 9), `seedExercises`, `SEED_EXERCISES` (Task 5), settings repository (Task 8), `restTimerStore`, `setupRestTimerNotifications` (Task 9)
- Produces:
  - `mutate<T>(action: (ctx: RepoContext) => T): T`, `subscribeToDbChanges`, `getDbVersion`
  - `useQuery<T>(query: (ctx: RepoContext) => T, deps: DependencyList): T`
  - `attemptMutation<T>(action: (ctx: RepoContext) => T): T | undefined`
  - `colors`, `spacing`; `formatKg(value)`, `formatDuration(ms)`, `formatClock(seconds)`, `formatDate(ms)`; `showError(error: unknown)`
  - Components `Button({ label, variant?, ...pressable })`, `TextField(TextInputProps)`, `Stepper({ label, value, step?, min, max, format?, onChange })`, `SegmentedControl<T>({ options, value, onChange })`, `EmptyState({ message })`
  - `interface SetDraft { weightKg: number | null; reps: number | null }`, `parseWeight(text)`, `parseReps(text)`, `formatInput(value)`, `nextSetType(type)`, `setLabels(sets)`

- [ ] **Step 1: Write the failing tests**

`apps/mobile/src/ui/format.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatClock, formatDuration, formatKg } from './format';

describe('format', () => {
  it('formats kilograms without needless decimals', () => {
    expect(formatKg(80)).toBe('80 kg');
    expect(formatKg(82.5)).toBe('82.5 kg');
    expect(formatKg(116.6667)).toBe('116.7 kg');
  });

  it('formats durations in hours and minutes', () => {
    expect(formatDuration(45 * 60_000)).toBe('45m');
    expect(formatDuration(75 * 60_000)).toBe('1h 15m');
  });

  it('formats a countdown clock', () => {
    expect(formatClock(5)).toBe('0:05');
    expect(formatClock(125)).toBe('2:05');
  });
});
```

`apps/mobile/src/features/workouts/set-input.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatInput, nextSetType, parseReps, parseWeight, setLabels } from './set-input';

describe('parseWeight', () => {
  it('accepts a comma as decimal separator', () => {
    expect(parseWeight('82,5')).toBe(82.5);
  });

  it('accepts a dot as decimal separator', () => {
    expect(parseWeight(' 82.5 ')).toBe(82.5);
  });

  it('returns null for empty, negative or invalid input', () => {
    expect(parseWeight('')).toBeNull();
    expect(parseWeight('-5')).toBeNull();
    expect(parseWeight('abc')).toBeNull();
  });
});

describe('parseReps', () => {
  it('accepts whole numbers only', () => {
    expect(parseReps('8')).toBe(8);
    expect(parseReps('8.5')).toBeNull();
    expect(parseReps('')).toBeNull();
  });
});

describe('formatInput', () => {
  it('renders null as an empty field', () => {
    expect(formatInput(null)).toBe('');
    expect(formatInput(82.5)).toBe('82.5');
  });
});

describe('nextSetType', () => {
  it('cycles normal, warmup, drop, failure', () => {
    expect(nextSetType('normal')).toBe('warmup');
    expect(nextSetType('warmup')).toBe('drop');
    expect(nextSetType('drop')).toBe('failure');
    expect(nextSetType('failure')).toBe('normal');
  });
});

describe('setLabels', () => {
  it('numbers working sets and marks special ones', () => {
    expect(setLabels([{ type: 'warmup' }, { type: 'normal' }, { type: 'normal' }, { type: 'drop' }, { type: 'failure' }])).toEqual([
      'W',
      '1',
      '2',
      'D',
      'F',
    ]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd apps/mobile && bunx vitest run src/ui src/features/workouts/set-input.test.ts`
Expected: FAIL on missing `./format` and `./set-input`.

- [ ] **Step 3: Implement the pure helpers**

`apps/mobile/src/ui/format.ts`:

```ts
export function formatKg(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} kg`;
}

export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function formatClock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
```

`apps/mobile/src/features/workouts/set-input.ts`:

```ts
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
```

- [ ] **Step 4: Run tests**

Run: `cd apps/mobile && bunx vitest run`
Expected: all PASS.

- [ ] **Step 5: Add reactivity and the UI kit**

`apps/mobile/src/db/db-changes.ts`:

```ts
import { appContext } from './client';
import type { RepoContext } from './context';

let version = 0;
const listeners = new Set<() => void>();

export function subscribeToDbChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDbVersion(): number {
  return version;
}

export function mutate<T>(action: (ctx: RepoContext) => T): T {
  const result = action(appContext);
  version += 1;
  listeners.forEach((listener) => listener());
  return result;
}
```

`apps/mobile/src/db/use-query.ts`:

```ts
import { useMemo, useSyncExternalStore, type DependencyList } from 'react';
import { appContext } from './client';
import type { RepoContext } from './context';
import { getDbVersion, subscribeToDbChanges } from './db-changes';

export function useQuery<T>(query: (ctx: RepoContext) => T, deps: DependencyList): T {
  const version = useSyncExternalStore(subscribeToDbChanges, getDbVersion);
  return useMemo(() => query(appContext), [version, ...deps]);
}
```

`apps/mobile/src/ui/show-error.ts`:

```ts
import { Alert } from 'react-native';

export function showError(error: unknown): void {
  Alert.alert('Something went wrong', error instanceof Error ? error.message : String(error));
}
```

`apps/mobile/src/db/attempt-mutation.ts`:

```ts
import { showError } from '../ui/show-error';
import type { RepoContext } from './context';
import { mutate } from './db-changes';

export function attemptMutation<T>(action: (ctx: RepoContext) => T): T | undefined {
  try {
    return mutate(action);
  } catch (error) {
    showError(error);
    return undefined;
  }
}
```

`apps/mobile/src/ui/theme.ts`:

```ts
export const colors = {
  background: '#0f1115',
  surface: '#1a1d24',
  surfaceAlt: '#232733',
  border: '#2e3340',
  text: '#f2f4f8',
  textMuted: '#8b93a7',
  primary: '#3b82f6',
  success: '#22c55e',
  danger: '#ef4444',
  warning: '#f59e0b',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
```

`apps/mobile/src/ui/button.tsx`:

```tsx
import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { colors, spacing } from './theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: Variant;
}

export function Button({ label, variant = 'primary', disabled, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [styles.base, styles[variant], (pressed || disabled) && styles.dimmed]}
      {...rest}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: 10, alignItems: 'center' },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surfaceAlt },
  danger: { backgroundColor: colors.danger },
  dimmed: { opacity: 0.6 },
  label: { color: colors.text, fontWeight: '600', fontSize: 16 },
});
```

`apps/mobile/src/ui/text-field.tsx`:

```tsx
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, spacing } from './theme';

export function TextField({ style, ...rest }: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...rest} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
});
```

`apps/mobile/src/ui/stepper.tsx`:

```tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

interface StepperProps {
  label: string;
  value: number;
  step?: number;
  min: number;
  max: number;
  format?: (value: number) => string;
  onChange(value: number): void;
}

export function Stepper({ label, value, step = 1, min, max, format = String, onChange }: StepperProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityLabel={`Decrease ${label}`} onPress={() => onChange(Math.max(min, value - step))} style={styles.button}>
        <Text style={styles.buttonText}>−</Text>
      </Pressable>
      <Text style={styles.value}>{format(value)}</Text>
      <Pressable accessibilityLabel={`Increase ${label}`} onPress={() => onChange(Math.min(max, value + step))} style={styles.button}>
        <Text style={styles.buttonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { flex: 1, color: colors.textMuted, fontSize: 14 },
  button: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.text, fontSize: 20 },
  value: { minWidth: 56, textAlign: 'center', color: colors.text, fontSize: 16, fontWeight: '600' },
});
```

`apps/mobile/src/ui/segmented-control.tsx`:

```tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: option.value === value }}
          onPress={() => onChange(option.value)}
          style={[styles.segment, option.value === value && styles.selected]}
        >
          <Text style={styles.label}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: spacing.xs, gap: spacing.xs },
  segment: { flex: 1, paddingVertical: spacing.sm, borderRadius: 8, alignItems: 'center' },
  selected: { backgroundColor: colors.primary },
  label: { color: colors.text, fontWeight: '600' },
});
```

`apps/mobile/src/ui/empty-state.tsx`:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, alignItems: 'center' },
  message: { color: colors.textMuted, fontSize: 15, textAlign: 'center' },
});
```

- [ ] **Step 6: Replace the root layout and add the tabs**

Delete `apps/mobile/app/index.tsx`.

`apps/mobile/app/_layout.tsx`:

```tsx
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import migrations from '../drizzle/migrations';
import { appContext, db } from '../src/db/client';
import { seedExercises } from '../src/features/exercises/exercise-repository';
import { SEED_EXERCISES } from '../src/features/exercises/seed-exercises';
import { setupRestTimerNotifications } from '../src/features/rest-timer/rest-timer-notifications';
import { restTimerStore } from '../src/features/rest-timer/rest-timer-store';
import { colors, spacing } from '../src/ui/theme';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!success) return;
    seedExercises(appContext, SEED_EXERCISES);
    restTimerStore.hydrate();
    void setupRestTimerNotifications();
    setReady(true);
  }, [success]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Database error: {error.message}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.xl },
  error: { color: colors.danger, textAlign: 'center' },
});
```

`apps/mobile/app/(tabs)/_layout.tsx`:

```tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { colors } from '../../src/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName) {
  return ({ color, size }: { color: string; size: number }) => <Ionicons name={name} color={color} size={size} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Train', tabBarIcon: tabIcon('barbell') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: tabIcon('time') }} />
      <Tabs.Screen name="exercises" options={{ title: 'Exercises', tabBarIcon: tabIcon('list') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: tabIcon('settings') }} />
    </Tabs>
  );
}
```

Interim tab screens (Tasks 11, 12 and 14 replace them):

`apps/mobile/app/(tabs)/index.tsx`:

```tsx
import { EmptyState } from '../../src/ui/empty-state';

export default function TrainScreen() {
  return <EmptyState message="Routines arrive in Task 12." />;
}
```

`apps/mobile/app/(tabs)/history.tsx`:

```tsx
import { EmptyState } from '../../src/ui/empty-state';

export default function HistoryScreen() {
  return <EmptyState message="History arrives in Task 14." />;
}
```

`apps/mobile/app/(tabs)/exercises.tsx`:

```tsx
import { EmptyState } from '../../src/ui/empty-state';

export default function ExercisesScreen() {
  return <EmptyState message="Exercises arrive in Task 11." />;
}
```

`apps/mobile/app/(tabs)/settings.tsx`:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import {
  getDefaultRestSeconds,
  MAX_REST_SECONDS,
  MIN_REST_SECONDS,
  setDefaultRestSeconds,
} from '../../src/features/settings/settings-repository';
import { formatClock } from '../../src/ui/format';
import { Stepper } from '../../src/ui/stepper';
import { colors, spacing } from '../../src/ui/theme';

export default function SettingsScreen() {
  const restSeconds = useQuery(getDefaultRestSeconds, []);

  return (
    <View style={styles.container}>
      <Text style={styles.section}>Rest timer</Text>
      <View style={styles.card}>
        <Stepper
          label="Default rest"
          value={restSeconds}
          step={15}
          min={MIN_REST_SECONDS}
          max={MAX_REST_SECONDS}
          format={formatClock}
          onChange={(value) => attemptMutation((ctx) => setDefaultRestSeconds(ctx, value))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  section: { color: colors.textMuted, fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg },
});
```

- [ ] **Step 7: Typecheck and verify on the phone**

Run: `cd apps/mobile && bunx tsc --noEmit && bunx vitest run`
Expected: no type errors, all tests PASS.

Run: `cd apps/mobile && bunx expo start --dev-client`
Expected on the phone: Android asks for notification permission; four tabs appear; Settings shows "Default rest 2:00"; pressing + shows 2:15 and the value survives closing and reopening the app.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile
git commit -m "feat(mobile): add app shell with migrations, reactive queries, tabs and settings"
```

---

### Task 11: Exercises tab, custom exercises, exercise picker

**Files:**
- Create: `apps/mobile/src/features/exercises/components/exercise-row.tsx`, `equipment-chips.tsx`, `exercise-picker-modal.tsx`
- Create: `apps/mobile/app/exercise/new.tsx`
- Modify: `apps/mobile/app/(tabs)/exercises.tsx`

**Interfaces:**
- Consumes: `listExercises`, `createExercise`, `Exercise` (Task 5), `EQUIPMENT`, `Equipment`, UI kit (Task 10)
- Produces:
  - `ExerciseRow({ exercise: Exercise; onPress(): void })`
  - `EquipmentChips({ value: Equipment | undefined; onChange(value: Equipment | undefined): void; allowAll: boolean })`
  - `ExercisePickerModal({ visible: boolean; exercises: Exercise[]; excludeIds: string[]; onPick(exerciseId: string): void; onClose(): void })`

- [ ] **Step 1: Write the presentational components**

`apps/mobile/src/features/exercises/components/exercise-row.tsx`:

```tsx
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';

interface ExerciseRowProps {
  exercise: Exercise;
  onPress(): void;
}

export function ExerciseRow({ exercise, onPress }: ExerciseRowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button">
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={styles.meta}>
        {exercise.equipment} · {exercise.muscleGroup || 'No muscle group'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  pressed: { backgroundColor: colors.surfaceAlt },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 2, textTransform: 'capitalize' },
});
```

`apps/mobile/src/features/exercises/components/equipment-chips.tsx`:

```tsx
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { EQUIPMENT, type Equipment } from '../../../db/schema';
import { colors, spacing } from '../../../ui/theme';

interface EquipmentChipsProps {
  value: Equipment | undefined;
  onChange(value: Equipment | undefined): void;
  allowAll: boolean;
}

export function EquipmentChips({ value, onChange, allowAll }: EquipmentChipsProps) {
  const options: (Equipment | undefined)[] = allowAll ? [undefined, ...EQUIPMENT] : [...EQUIPMENT];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option ?? 'all'}
          onPress={() => onChange(option)}
          style={[styles.chip, option === value && styles.selected]}
          accessibilityState={{ selected: option === value }}
        >
          <Text style={styles.label}>{option ?? 'all'}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingVertical: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: 16, backgroundColor: colors.surfaceAlt },
  selected: { backgroundColor: colors.primary },
  label: { color: colors.text, textTransform: 'capitalize' },
});
```

`apps/mobile/src/features/exercises/components/exercise-picker-modal.tsx`:

```tsx
import { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { TextField } from '../../../ui/text-field';
import { colors, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';
import { ExerciseRow } from './exercise-row';

interface ExercisePickerModalProps {
  visible: boolean;
  exercises: Exercise[];
  excludeIds: string[];
  onPick(exerciseId: string): void;
  onClose(): void;
}

export function ExercisePickerModal({ visible, exercises, excludeIds, onPick, onClose }: ExercisePickerModalProps) {
  const [search, setSearch] = useState('');
  const options = useMemo(() => {
    const query = search.trim().toLowerCase();
    const excluded = new Set(excludeIds);
    return exercises.filter((exercise) => !excluded.has(exercise.id) && exercise.name.toLowerCase().includes(query));
  }, [exercises, excludeIds, search]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TextField autoFocus placeholder="Search exercises" value={search} onChangeText={setSearch} style={styles.search} />
          <Button label="Close" variant="secondary" onPress={onClose} />
        </View>
        <FlatList
          data={options}
          keyExtractor={(exercise) => exercise.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ExerciseRow
              exercise={item}
              onPress={() => {
                setSearch('');
                onPick(item.id);
              }}
            />
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: spacing.xl },
  header: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  search: { flex: 1 },
});
```

- [ ] **Step 2: Write the containers**

Replace `apps/mobile/app/(tabs)/exercises.tsx`:

```tsx
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { Equipment } from '../../src/db/schema';
import { useQuery } from '../../src/db/use-query';
import { EquipmentChips } from '../../src/features/exercises/components/equipment-chips';
import { ExerciseRow } from '../../src/features/exercises/components/exercise-row';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { TextField } from '../../src/ui/text-field';
import { spacing } from '../../src/ui/theme';

export default function ExercisesScreen() {
  const [search, setSearch] = useState('');
  const [equipment, setEquipment] = useState<Equipment | undefined>();
  const items = useQuery((ctx) => listExercises(ctx, { search, equipment }), [search, equipment]);

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextField placeholder="Search exercises" value={search} onChangeText={setSearch} />
        <EquipmentChips value={equipment} onChange={setEquipment} allowAll />
      </View>
      <FlatList
        data={items}
        keyExtractor={(exercise) => exercise.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <ExerciseRow exercise={item} onPress={() => router.push(`/exercise/${item.id}`)} />}
        ListEmptyComponent={<EmptyState message="No exercises match." />}
        ListFooterComponent={
          <View style={styles.footer}>
            <Button label="Create exercise" variant="secondary" onPress={() => router.push('/exercise/new')} />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  footer: { padding: spacing.lg },
});
```

`apps/mobile/app/exercise/new.tsx`:

```tsx
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import type { Equipment } from '../../src/db/schema';
import { EquipmentChips } from '../../src/features/exercises/components/equipment-chips';
import { createExercise } from '../../src/features/exercises/exercise-repository';
import { Button } from '../../src/ui/button';
import { TextField } from '../../src/ui/text-field';
import { colors, spacing } from '../../src/ui/theme';

export default function NewExerciseScreen() {
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('barbell');

  function save() {
    const created = attemptMutation((ctx) => createExercise(ctx, { name, equipment, muscleGroup }));
    if (created) router.back();
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'New exercise' }} />
      <TextField placeholder="Name" value={name} onChangeText={setName} autoFocus />
      <TextField placeholder="Muscle group (e.g. Chest)" value={muscleGroup} onChangeText={setMuscleGroup} />
      <Text style={styles.label}>Equipment</Text>
      <EquipmentChips value={equipment} onChange={(value) => value && setEquipment(value)} allowAll={false} />
      <Button label="Save" onPress={save} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  label: { color: colors.textMuted, fontSize: 13 },
});
```

- [ ] **Step 3: Typecheck and verify on the phone**

Run: `cd apps/mobile && bunx tsc --noEmit && bunx vitest run`
Expected: PASS.

Manual check (Metro running): Exercises tab lists the 40 seeded exercises alphabetically; typing "curl" leaves the curl variants; the "dumbbell" chip filters; "Create exercise" with name "Cable Fly", equipment cable, saves and the new exercise appears in the list. Tapping an exercise opens a "not found" route for now (Task 14 adds it).

- [ ] **Step 4: Commit**

```bash
git add apps/mobile
git commit -m "feat(mobile): add exercise library screen, custom exercises and picker"
```

---

### Task 12: Train tab and routine editor

**Files:**
- Create: `apps/mobile/src/features/routines/components/routine-card.tsx`, `routine-editor.tsx`
- Create: `apps/mobile/app/routine/[id].tsx`
- Modify: `apps/mobile/app/(tabs)/index.tsx`

**Interfaces:**
- Consumes: routine repository (Task 6), `getActiveWorkoutId`, `startWorkout` (Task 7), `getDefaultRestSeconds` (Task 8), `ExercisePickerModal` (Task 11), UI kit (Task 10)
- Produces:
  - `RoutineCard({ routine: RoutineSummary; startDisabled: boolean; onStart(): void; onEdit(): void })`
  - `interface RoutineDraft { name: string; notes: string | null; exercises: RoutineExerciseInput[] }`
  - `RoutineEditor({ initial?: RoutineDetail; exercises: Exercise[]; defaultRestSeconds: number; onSave(draft: RoutineDraft): void; onDelete?: () => void })`
  - Route `/workout/[id]` is pushed here and implemented in Task 13.

- [ ] **Step 1: Write the presentational components**

`apps/mobile/src/features/routines/components/routine-card.tsx`:

```tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../ui/button';
import { colors, spacing } from '../../../ui/theme';
import type { RoutineSummary } from '../routine-repository';

interface RoutineCardProps {
  routine: RoutineSummary;
  startDisabled: boolean;
  onStart(): void;
  onEdit(): void;
}

export function RoutineCard({ routine, startDisabled, onStart, onEdit }: RoutineCardProps) {
  return (
    <View style={styles.card}>
      <Pressable style={styles.info} onPress={onEdit} accessibilityLabel={`Edit ${routine.name}`}>
        <Text style={styles.name}>{routine.name}</Text>
        <Text style={styles.exercises} numberOfLines={2}>
          {routine.exerciseNames.join(', ') || 'No exercises'}
        </Text>
      </Pressable>
      <Button label="Start" onPress={onStart} disabled={startDisabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg },
  info: { flex: 1 },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  exercises: { color: colors.textMuted, fontSize: 13, marginTop: spacing.xs },
});
```

`apps/mobile/src/features/routines/components/routine-editor.tsx`:

```tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../ui/button';
import { formatClock } from '../../../ui/format';
import { Stepper } from '../../../ui/stepper';
import { TextField } from '../../../ui/text-field';
import { colors, spacing } from '../../../ui/theme';
import { ExercisePickerModal } from '../../exercises/components/exercise-picker-modal';
import type { Exercise } from '../../exercises/exercise-repository';
import { MAX_REST_SECONDS, MIN_REST_SECONDS } from '../../settings/settings-repository';
import type { RoutineDetail, RoutineExerciseInput } from '../routine-repository';

export interface RoutineDraft {
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

interface RoutineEditorProps {
  initial?: RoutineDetail;
  exercises: Exercise[];
  defaultRestSeconds: number;
  onSave(draft: RoutineDraft): void;
  onDelete?: () => void;
}

export function RoutineEditor({ initial, exercises, defaultRestSeconds, onSave, onDelete }: RoutineEditorProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<RoutineExerciseInput[]>(
    initial?.exercises.map(({ exerciseId, targetSets, restSeconds }) => ({ exerciseId, targetSets, restSeconds })) ?? [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const namesById = useMemo(() => new Map(exercises.map((exercise) => [exercise.id, exercise.name])), [exercises]);

  function update(index: number, patch: Partial<RoutineExerciseInput>) {
    setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, delta: number) {
    setItems((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextField placeholder="Routine name" value={name} onChangeText={setName} />
        {items.map((item, index) => (
          <View key={item.exerciseId} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.exerciseName}>{namesById.get(item.exerciseId) ?? 'Unknown exercise'}</Text>
              <Pressable accessibilityLabel="Move up" onPress={() => move(index, -1)} hitSlop={8}>
                <Ionicons name="chevron-up" size={20} color={colors.textMuted} />
              </Pressable>
              <Pressable accessibilityLabel="Move down" onPress={() => move(index, 1)} hitSlop={8}>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </Pressable>
              <Pressable
                accessibilityLabel="Remove exercise"
                onPress={() => setItems((current) => current.filter((_, i) => i !== index))}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
            <Stepper label="Sets" value={item.targetSets} min={1} max={20} onChange={(targetSets) => update(index, { targetSets })} />
            <Stepper
              label="Rest"
              value={item.restSeconds ?? defaultRestSeconds}
              step={15}
              min={MIN_REST_SECONDS}
              max={MAX_REST_SECONDS}
              format={formatClock}
              onChange={(restSeconds) => update(index, { restSeconds })}
            />
          </View>
        ))}
        <Button label="Add exercise" variant="secondary" onPress={() => setPickerOpen(true)} />
        {onDelete && <Button label="Delete routine" variant="danger" onPress={onDelete} />}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Save" onPress={() => onSave({ name, notes: initial?.notes ?? null, exercises: items })} />
      </View>
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={items.map((item) => item.exerciseId)}
        onPick={(exerciseId) => {
          setItems((current) => [...current, { exerciseId, targetSets: 3, restSeconds: null }]);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  exerciseName: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
  footer: { padding: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
```

- [ ] **Step 2: Write the containers**

Replace `apps/mobile/app/(tabs)/index.tsx`:

```tsx
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { RoutineCard } from '../../src/features/routines/components/routine-card';
import { listRoutines } from '../../src/features/routines/routine-repository';
import { getActiveWorkoutId, startWorkout } from '../../src/features/workouts/workout-repository';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { colors, spacing } from '../../src/ui/theme';

export default function TrainScreen() {
  const activeWorkoutId = useQuery(getActiveWorkoutId, []);
  const routines = useQuery(listRoutines, []);

  function start(routineId?: string) {
    const id = attemptMutation((ctx) => startWorkout(ctx, { routineId }));
    if (id) router.push(`/workout/${id}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {activeWorkoutId ? (
        <Button label="Resume workout" onPress={() => router.push(`/workout/${activeWorkoutId}`)} />
      ) : (
        <Button label="Start empty workout" onPress={() => start()} />
      )}
      <View style={styles.header}>
        <Text style={styles.title}>Routines</Text>
        <Button label="New" variant="secondary" onPress={() => router.push('/routine/new')} />
      </View>
      {routines.length === 0 && <EmptyState message="No routines yet." />}
      {routines.map((routine) => (
        <RoutineCard
          key={routine.id}
          routine={routine}
          startDisabled={Boolean(activeWorkoutId)}
          onStart={() => start(routine.id)}
          onEdit={() => router.push(`/routine/${routine.id}`)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
});
```

`apps/mobile/app/routine/[id].tsx`:

```tsx
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { RoutineEditor, type RoutineDraft } from '../../src/features/routines/components/routine-editor';
import { deleteRoutine, getRoutineDetail, saveRoutine } from '../../src/features/routines/routine-repository';
import { getDefaultRestSeconds } from '../../src/features/settings/settings-repository';
import { EmptyState } from '../../src/ui/empty-state';

export default function RoutineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const existing = useQuery((ctx) => (isNew ? undefined : getRoutineDetail(ctx, id)), [id, isNew]);
  const exercises = useQuery((ctx) => listExercises(ctx), []);
  const defaultRestSeconds = useQuery(getDefaultRestSeconds, []);

  function save(draft: RoutineDraft) {
    const savedId = attemptMutation((ctx) => saveRoutine(ctx, { id: isNew ? undefined : id, ...draft }));
    if (savedId) router.back();
  }

  function remove() {
    Alert.alert('Delete routine?', 'Past workouts are kept.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          router.back();
          attemptMutation((ctx) => deleteRoutine(ctx, id));
        },
      },
    ]);
  }

  if (!isNew && !existing) return <EmptyState message="Routine not found." />;

  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'New routine' : 'Edit routine' }} />
      <RoutineEditor
        key={existing?.id ?? 'new'}
        initial={existing}
        exercises={exercises}
        defaultRestSeconds={defaultRestSeconds}
        onSave={save}
        onDelete={isNew ? undefined : remove}
      />
    </>
  );
}
```

- [ ] **Step 3: Typecheck and verify on the phone**

Run: `cd apps/mobile && bunx tsc --noEmit && bunx vitest run`
Expected: PASS.

Manual check: Train → New → name "Push", add Bench Press and Overhead Press, set Bench to 4 sets and rest 3:00, move Overhead Press up, Save → card "Push · Overhead Press, Bench Press". Reopen the card: values persisted. Delete routine → card disappears. Saving with an empty name shows "Routine name is required".

- [ ] **Step 4: Commit**

```bash
git add apps/mobile
git commit -m "feat(mobile): add train tab and routine editor"
```

---

### Task 13: Workout screen, rest timer bar, finish summary

**Files:**
- Create: `apps/mobile/src/features/workouts/components/set-row-view.tsx`, `workout-exercise-card.tsx`, `workout-editor.tsx`, `rest-timer-bar.tsx`, `elapsed-time.tsx`
- Create: `apps/mobile/src/features/exercises/record-format.ts`
- Create: `apps/mobile/app/workout/[id].tsx`, `apps/mobile/app/workout/summary/[id].tsx`
- Test: `apps/mobile/src/features/exercises/record-format.test.ts`

**Interfaces:**
- Consumes: workout repository (Task 7), `getPreviousSets` (Task 8), `getWorkoutSummary` (Task 8), `getDefaultRestSeconds` (Task 8), `useRestTimer` (Task 9), set-input helpers and UI kit (Task 10), `ExercisePickerModal` (Task 11), domain `PreviousSet`, `RecordKind`, `RECORD_KINDS`
- Produces:
  - `RECORD_LABELS: Record<RecordKind, string>`, `formatRecord(kind: RecordKind, value: number | null): string`
  - `columnStyles` (shared column layout), `SetRowView`, `WorkoutExerciseCard`, `WorkoutEditor`, `RestTimerBar`, `ElapsedTime`

- [ ] **Step 1: Write the failing test**

`apps/mobile/src/features/exercises/record-format.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatRecord, RECORD_LABELS } from './record-format';

describe('record format', () => {
  it('labels every record kind', () => {
    expect(RECORD_LABELS).toEqual({
      maxWeightKg: 'Max weight',
      estimatedOneRepMax: 'Estimated 1RM',
      bestSetVolume: 'Best set volume',
      maxReps: 'Max reps',
    });
  });

  it('formats weights in kilograms and reps as reps', () => {
    expect(formatRecord('estimatedOneRepMax', 116.6667)).toBe('116.7 kg');
    expect(formatRecord('maxReps', 12)).toBe('12 reps');
  });

  it('shows a dash for missing records', () => {
    expect(formatRecord('maxWeightKg', null)).toBe('—');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd apps/mobile && bunx vitest run src/features/exercises/record-format.test.ts`
Expected: FAIL, missing `./record-format`.

- [ ] **Step 3: Implement record formatting**

`apps/mobile/src/features/exercises/record-format.ts`:

```ts
import type { RecordKind } from '@workout/domain';
import { formatKg } from '../../ui/format';

export const RECORD_LABELS: Record<RecordKind, string> = {
  maxWeightKg: 'Max weight',
  estimatedOneRepMax: 'Estimated 1RM',
  bestSetVolume: 'Best set volume',
  maxReps: 'Max reps',
};

export function formatRecord(kind: RecordKind, value: number | null): string {
  if (value === null) return '—';
  return kind === 'maxReps' ? `${value} reps` : formatKg(value);
}
```

Run: `cd apps/mobile && bunx vitest run`
Expected: PASS.

- [ ] **Step 4: Write the workout components**

`apps/mobile/src/features/workouts/components/set-row-view.tsx`:

```tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import type { PreviousSet } from '@workout/domain';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import { formatInput, nextSetType, parseReps, parseWeight, type SetDraft } from '../set-input';
import type { SetPatch, SetRow } from '../workout-repository';

interface SetRowViewProps {
  label: string;
  set: SetRow;
  previous: PreviousSet | undefined;
  onChange(patch: SetPatch): void;
  onToggle(draft: SetDraft): void;
  onRemove(): void;
}

export function SetRowView({ label, set, previous, onChange, onToggle, onRemove }: SetRowViewProps) {
  const [weight, setWeight] = useState(formatInput(set.weightKg));
  const [reps, setReps] = useState(formatInput(set.reps));

  useEffect(() => {
    setWeight(formatInput(set.weightKg));
    setReps(formatInput(set.reps));
  }, [set.updatedAt]);

  const done = set.completedAt !== null;

  return (
    <View style={[columnStyles.row, done && styles.done]}>
      <Pressable
        style={columnStyles.set}
        onPress={() => onChange({ type: nextSetType(set.type) })}
        onLongPress={onRemove}
        accessibilityLabel="Change set type, long press to remove"
      >
        <Text style={[styles.label, set.type !== 'normal' && styles.special]}>{label}</Text>
      </Pressable>
      <Text style={[columnStyles.previous, styles.previous]}>{previous ? `${previous.weightKg} × ${previous.reps}` : '—'}</Text>
      <TextInput
        style={[columnStyles.input, styles.input]}
        value={weight}
        onChangeText={setWeight}
        onEndEditing={() => onChange({ weightKg: parseWeight(weight) })}
        keyboardType="decimal-pad"
        placeholder={previous ? String(previous.weightKg) : ''}
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        accessibilityLabel="Weight in kilograms"
      />
      <TextInput
        style={[columnStyles.input, styles.input]}
        value={reps}
        onChangeText={setReps}
        onEndEditing={() => onChange({ reps: parseReps(reps) })}
        keyboardType="number-pad"
        placeholder={previous ? String(previous.reps) : ''}
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        accessibilityLabel="Reps"
      />
      <Pressable
        style={[columnStyles.check, styles.check, done && styles.checkDone]}
        onPress={() => onToggle({ weightKg: parseWeight(weight), reps: parseReps(reps) })}
        accessibilityLabel={done ? 'Mark set as not done' : 'Mark set as done'}
      >
        <Ionicons name="checkmark" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

export const columnStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs, paddingHorizontal: spacing.xs },
  set: { flex: 0.6, alignItems: 'center' },
  previous: { flex: 1.4, textAlign: 'center' },
  input: { flex: 1 },
  check: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center' },
});

const styles = StyleSheet.create({
  done: { backgroundColor: 'rgba(34, 197, 94, 0.15)', borderRadius: 8 },
  label: { color: colors.text, fontWeight: '700' },
  special: { color: colors.warning },
  previous: { color: colors.textMuted, fontSize: 13 },
  input: { backgroundColor: colors.surfaceAlt, color: colors.text, borderRadius: 8, paddingVertical: spacing.xs, textAlign: 'center', fontSize: 16 },
  check: { borderRadius: 8, backgroundColor: colors.surfaceAlt },
  checkDone: { backgroundColor: colors.success },
});
```

`apps/mobile/src/features/workouts/components/workout-exercise-card.tsx`:

```tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import type { PreviousSet } from '@workout/domain';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import { setLabels, type SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutExerciseDetail } from '../workout-repository';
import { columnStyles, SetRowView } from './set-row-view';

interface WorkoutExerciseCardProps {
  exercise: WorkoutExerciseDetail;
  previous: PreviousSet[];
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(): void;
  onRemoveSet(setId: string): void;
  onRemove(): void;
}

export function WorkoutExerciseCard({ exercise, previous, onUpdateSet, onToggleSet, onAddSet, onRemoveSet, onRemove }: WorkoutExerciseCardProps) {
  const labels = setLabels(exercise.sets);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{exercise.exerciseName}</Text>
        <Pressable accessibilityLabel={`Remove ${exercise.exerciseName}`} onPress={onRemove} hitSlop={8}>
          <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
      <View style={columnStyles.row}>
        <Text style={[columnStyles.set, styles.column]}>SET</Text>
        <Text style={[columnStyles.previous, styles.column]}>PREVIOUS</Text>
        <Text style={[columnStyles.input, styles.column]}>KG</Text>
        <Text style={[columnStyles.input, styles.column]}>REPS</Text>
        <View style={columnStyles.check} />
      </View>
      {exercise.sets.map((set, index) => (
        <SetRowView
          key={set.id}
          label={labels[index] ?? ''}
          set={set}
          previous={previous[index]}
          onChange={(patch) => onUpdateSet(set.id, patch)}
          onToggle={(draft) => onToggleSet(set, draft, previous[index])}
          onRemove={() => onRemoveSet(set.id)}
        />
      ))}
      <Pressable onPress={onAddSet} style={styles.addSet} accessibilityRole="button">
        <Text style={styles.addSetText}>+ Add set</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginBottom: spacing.xs },
  title: { color: colors.primary, fontSize: 17, fontWeight: '700' },
  column: { color: colors.textMuted, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  addSet: { paddingVertical: spacing.sm, alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: 8, marginTop: spacing.xs },
  addSetText: { color: colors.text, fontWeight: '600' },
});
```

`apps/mobile/src/features/workouts/components/workout-editor.tsx`:

```tsx
import type { PreviousSet } from '@workout/domain';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { spacing } from '../../../ui/theme';
import type { SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutDetail, WorkoutExerciseDetail } from '../workout-repository';
import { WorkoutExerciseCard } from './workout-exercise-card';

interface WorkoutEditorProps {
  workout: WorkoutDetail;
  previousByExercise: Map<string, PreviousSet[]>;
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(exercise: WorkoutExerciseDetail, set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(workoutExerciseId: string): void;
  onRemoveSet(setId: string): void;
  onRemoveExercise(workoutExerciseId: string): void;
  onAddExercise(): void;
  footer: ReactNode;
}

export function WorkoutEditor({
  workout,
  previousByExercise,
  onUpdateSet,
  onToggleSet,
  onAddSet,
  onRemoveSet,
  onRemoveExercise,
  onAddExercise,
  footer,
}: WorkoutEditorProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {workout.exercises.map((exercise) => (
        <WorkoutExerciseCard
          key={exercise.id}
          exercise={exercise}
          previous={previousByExercise.get(exercise.exerciseId) ?? []}
          onUpdateSet={onUpdateSet}
          onToggleSet={(set, draft, previous) => onToggleSet(exercise, set, draft, previous)}
          onAddSet={() => onAddSet(exercise.id)}
          onRemoveSet={onRemoveSet}
          onRemove={() => onRemoveExercise(exercise.id)}
        />
      ))}
      <Button label="Add exercise" variant="secondary" onPress={onAddExercise} />
      <View style={styles.footer}>{footer}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: 120 },
  footer: { flexDirection: 'row', gap: spacing.md },
});
```

`apps/mobile/src/features/workouts/components/rest-timer-bar.tsx`:

```tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatClock } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';

interface RestTimerBarProps {
  remainingSeconds: number;
  onAdjust(deltaSeconds: number): void;
  onSkip(): void;
}

export function RestTimerBar({ remainingSeconds, onAdjust, onSkip }: RestTimerBarProps) {
  return (
    <View style={styles.bar}>
      <Ionicons name="timer-outline" size={22} color={colors.text} />
      <Text style={styles.time}>{formatClock(remainingSeconds)}</Text>
      <Pressable style={styles.chip} onPress={() => onAdjust(-15)} accessibilityLabel="Subtract 15 seconds">
        <Text style={styles.chipText}>−15</Text>
      </Pressable>
      <Pressable style={styles.chip} onPress={() => onAdjust(15)} accessibilityLabel="Add 15 seconds">
        <Text style={styles.chipText}>+15</Text>
      </Pressable>
      <Pressable style={styles.chip} onPress={onSkip} accessibilityLabel="Skip rest">
        <Text style={styles.chipText}>Skip</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: spacing.md,
  },
  time: { flex: 1, color: colors.text, fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chip: { backgroundColor: 'rgba(0, 0, 0, 0.25)', borderRadius: 8, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  chipText: { color: colors.text, fontWeight: '600' },
});
```

`apps/mobile/src/features/workouts/components/elapsed-time.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { formatClock } from '../../../ui/format';
import { colors } from '../../../ui/theme';

export function ElapsedTime({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(interval);
  }, []);

  return <Text style={styles.text}>{formatClock(Math.max(0, Math.floor((now - startedAt) / 1_000)))}</Text>;
}

const styles = StyleSheet.create({
  text: { color: colors.textMuted, fontSize: 16, fontVariant: ['tabular-nums'] },
});
```

- [ ] **Step 5: Write the workout container**

`apps/mobile/app/workout/[id].tsx`:

```tsx
import type { PreviousSet } from '@workout/domain';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { ExercisePickerModal } from '../../src/features/exercises/components/exercise-picker-modal';
import { getPreviousSets } from '../../src/features/exercises/exercise-history';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { useRestTimer } from '../../src/features/rest-timer/use-rest-timer';
import { getDefaultRestSeconds } from '../../src/features/settings/settings-repository';
import { ElapsedTime } from '../../src/features/workouts/components/elapsed-time';
import { RestTimerBar } from '../../src/features/workouts/components/rest-timer-bar';
import { WorkoutEditor } from '../../src/features/workouts/components/workout-editor';
import type { SetDraft } from '../../src/features/workouts/set-input';
import {
  addExerciseToWorkout,
  addSet,
  completeSet,
  deleteWorkout,
  finishWorkout,
  getWorkoutDetail,
  removeSet,
  removeWorkoutExercise,
  uncompleteSet,
  updateSet,
  type SetRow,
  type WorkoutExerciseDetail,
} from '../../src/features/workouts/workout-repository';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { showError } from '../../src/ui/show-error';

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = useQuery((ctx) => getWorkoutDetail(ctx, id), [id]);
  const exercises = useQuery((ctx) => listExercises(ctx), []);
  const defaultRestSeconds = useQuery(getDefaultRestSeconds, []);
  const previousByExercise = useQuery(
    (ctx) =>
      new Map<string, PreviousSet[]>(
        (workout?.exercises ?? []).map((exercise) => [
          exercise.exerciseId,
          getPreviousSets(ctx, exercise.exerciseId, { workoutId: workout!.id, startedAt: workout!.startedAt }),
        ]),
      ),
    [workout],
  );
  const restTimer = useRestTimer();
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!workout) return <EmptyState message="Workout not found." />;

  const isActive = workout.finishedAt === null;

  function toggleSet(exercise: WorkoutExerciseDetail, set: SetRow, draft: SetDraft, previous: PreviousSet | undefined) {
    if (set.completedAt !== null) {
      attemptMutation((ctx) => uncompleteSet(ctx, set.id));
      return;
    }
    const completed = attemptMutation((ctx) => {
      updateSet(ctx, set.id, draft);
      return completeSet(ctx, set.id, previous);
    });
    if (completed === false) showError(new Error('Enter reps before checking the set.'));
    if (completed && isActive) void restTimer.start(exercise.restSeconds ?? defaultRestSeconds);
  }

  function finish() {
    Alert.alert('Finish workout?', 'Sets that are not checked will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Finish',
        onPress: () => {
          attemptMutation((ctx) => finishWorkout(ctx, workout.id));
          void restTimer.skip();
          router.replace(`/workout/summary/${workout.id}`);
        },
      },
    ]);
  }

  function remove(title: string) {
    Alert.alert(title, 'This workout will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          router.back();
          attemptMutation((ctx) => deleteWorkout(ctx, workout.id));
          if (isActive) void restTimer.skip();
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <Stack.Screen
        options={{ title: workout.name, headerRight: isActive ? () => <ElapsedTime startedAt={workout.startedAt} /> : undefined }}
      />
      <WorkoutEditor
        workout={workout}
        previousByExercise={previousByExercise}
        onUpdateSet={(setId, patch) => attemptMutation((ctx) => updateSet(ctx, setId, patch))}
        onToggleSet={toggleSet}
        onAddSet={(workoutExerciseId) => attemptMutation((ctx) => addSet(ctx, workoutExerciseId))}
        onRemoveSet={(setId) => attemptMutation((ctx) => removeSet(ctx, setId))}
        onRemoveExercise={(workoutExerciseId) => attemptMutation((ctx) => removeWorkoutExercise(ctx, workoutExerciseId))}
        onAddExercise={() => setPickerOpen(true)}
        footer={
          isActive ? (
            <>
              <Button label="Discard" variant="danger" onPress={() => remove('Discard workout?')} />
              <Button label="Finish" onPress={finish} />
            </>
          ) : (
            <Button label="Delete workout" variant="danger" onPress={() => remove('Delete workout?')} />
          )
        }
      />
      {isActive && restTimer.timer && (
        <RestTimerBar remainingSeconds={restTimer.remaining} onAdjust={restTimer.adjust} onSkip={restTimer.skip} />
      )}
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={workout.exercises.map((exercise) => exercise.exerciseId)}
        onPick={(exerciseId) => {
          attemptMutation((ctx) => addExerciseToWorkout(ctx, workout.id, exerciseId));
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
```

- [ ] **Step 6: Write the summary screen**

`apps/mobile/app/workout/summary/[id].tsx`:

```tsx
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '../../../src/db/use-query';
import { RECORD_LABELS } from '../../../src/features/exercises/record-format';
import { getWorkoutSummary } from '../../../src/features/workouts/workout-summary';
import { Button } from '../../../src/ui/button';
import { EmptyState } from '../../../src/ui/empty-state';
import { formatDuration, formatKg } from '../../../src/ui/format';
import { colors, spacing } from '../../../src/ui/theme';

export default function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const summary = useQuery((ctx) => getWorkoutSummary(ctx, id), [id]);

  if (!summary) return <EmptyState message="Workout not found." />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Workout complete', headerBackVisible: false }} />
      <Text style={styles.name}>{summary.name}</Text>
      <View style={styles.stats}>
        <Stat label="Duration" value={formatDuration(summary.durationMs)} />
        <Stat label="Volume" value={formatKg(summary.totalVolume)} />
        <Stat label="Sets" value={String(summary.completedSets)} />
      </View>
      <Text style={styles.section}>New records</Text>
      {summary.newRecords.length === 0 ? (
        <Text style={styles.muted}>No new records this time. Keep going.</Text>
      ) : (
        summary.newRecords.map((entry) => (
          <View key={entry.exerciseId} style={styles.record}>
            <Text style={styles.recordName}>🏆 {entry.exerciseName}</Text>
            <Text style={styles.muted}>{entry.kinds.map((kind) => RECORD_LABELS[kind]).join(' · ')}</Text>
          </View>
        ))
      )}
      <Button label="Done" onPress={() => router.dismissAll()} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  name: { color: colors.text, fontSize: 24, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 18, fontWeight: '700' },
  section: { color: colors.textMuted, fontSize: 13, fontWeight: '600', textTransform: 'uppercase', marginTop: spacing.md },
  record: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  recordName: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.textMuted },
});
```

- [ ] **Step 7: Typecheck and verify on the phone**

Run: `cd apps/mobile && bunx tsc --noEmit && bunx vitest run`
Expected: PASS.

Manual check on the phone, in order:
1. Start the "Push" routine; rows show empty fields, PREVIOUS shows "—".
2. Type `60,5` and `8` in set 1, tap ✓ without closing the keyboard → row turns green with 60.5 × 8; rest bar counts down from the routine's rest.
3. Lock the phone and wait for the timer end → a "Rest is over" notification vibrates.
4. Tap set label twice → shows "D"; long-press a set → it disappears.
5. Kill the app from recents, reopen → Train shows "Resume workout"; the timer bar resumes if time remains.
6. Finish → summary with duration, volume, sets; "No new records" on the first workout.
7. Start the routine again → PREVIOUS shows "60.5 × 8"; tapping ✓ on an empty row fills 60.5 × 8; beating it shows 🏆 on the summary.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile
git commit -m "feat(mobile): add live workout screen with rest timer and finish summary"
```

---

### Task 14: History tab and exercise detail (records, charts, history)

**Files:**
- Create: `apps/mobile/src/features/workouts/components/workout-history-card.tsx`
- Create: `apps/mobile/src/features/exercises/components/exercise-records-view.tsx`, `progression-chart.tsx`, `exercise-charts.tsx`, `exercise-session-list.tsx`
- Create: `apps/mobile/app/exercise/[id].tsx`
- Modify: `apps/mobile/app/(tabs)/history.tsx`

**Interfaces:**
- Consumes: `listFinishedWorkouts`, `WorkoutListItem` (Task 7), `getExerciseSessions` (Task 8), `getExercise` (Task 5), `RECORD_LABELS`, `formatRecord` (Task 13), domain `computeExerciseRecords`, `buildProgressionSeries`, `RECORD_KINDS`, `ProgressionMetric`, `ProgressionPoint`, `ExerciseRecords`, `ExerciseSession`
- Produces: `WorkoutHistoryCard`, `ExerciseRecordsView`, `ProgressionChart`, `ExerciseCharts`, `ExerciseSessionList`

- [ ] **Step 1: Write the history components and tab**

`apps/mobile/src/features/workouts/components/workout-history-card.tsx`:

```tsx
import { Pressable, StyleSheet, Text } from 'react-native';
import { formatDate, formatDuration } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';
import type { WorkoutListItem } from '../workout-repository';

interface WorkoutHistoryCardProps {
  workout: WorkoutListItem;
  onPress(): void;
}

export function WorkoutHistoryCard({ workout, onPress }: WorkoutHistoryCardProps) {
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button">
      <Text style={styles.name}>{workout.name}</Text>
      <Text style={styles.meta}>
        {formatDate(workout.startedAt)} · {formatDuration(workout.finishedAt - workout.startedAt)}
      </Text>
      <Text style={styles.exercises} numberOfLines={2}>
        {workout.exerciseNames.join(', ') || 'No exercises'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.xs },
  pressed: { backgroundColor: colors.surfaceAlt },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: 13 },
  exercises: { color: colors.text, fontSize: 14 },
});
```

Replace `apps/mobile/app/(tabs)/history.tsx`:

```tsx
import { router } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';
import { useQuery } from '../../src/db/use-query';
import { WorkoutHistoryCard } from '../../src/features/workouts/components/workout-history-card';
import { listFinishedWorkouts } from '../../src/features/workouts/workout-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { spacing } from '../../src/ui/theme';

export default function HistoryScreen() {
  const workouts = useQuery(listFinishedWorkouts, []);

  return (
    <FlatList
      data={workouts}
      keyExtractor={(workout) => workout.id}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => <WorkoutHistoryCard workout={item} onPress={() => router.push(`/workout/${item.id}`)} />}
      ListEmptyComponent={<EmptyState message="Finished workouts show up here." />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
});
```

- [ ] **Step 2: Write the exercise detail components**

`apps/mobile/src/features/exercises/components/exercise-records-view.tsx`:

```tsx
import { RECORD_KINDS, type ExerciseRecords } from '@workout/domain';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import { formatRecord, RECORD_LABELS } from '../record-format';

export function ExerciseRecordsView({ records }: { records: ExerciseRecords }) {
  return (
    <View style={styles.card}>
      {RECORD_KINDS.map((kind) => (
        <View key={kind} style={styles.row}>
          <Text style={styles.label}>{RECORD_LABELS[kind]}</Text>
          <Text style={styles.value}>{formatRecord(kind, records[kind])}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textMuted, fontSize: 15 },
  value: { color: colors.text, fontSize: 15, fontWeight: '700' },
});
```

`apps/mobile/src/features/exercises/components/progression-chart.tsx`:

```tsx
import { defineChart, dot, lineY } from '@tanstack/charts';
import { Chart } from '@tanstack/charts/react-native';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import type { ProgressionPoint } from '@workout/domain';
import { scaleUtc } from 'd3-scale';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';

interface ProgressionChartProps {
  title: string;
  unit: string;
  points: ProgressionPoint[];
}

export function ProgressionChart({ title, unit, points }: ProgressionChartProps) {
  const definition = useMemo(
    () =>
      defineChart({
        marks: [lineY(points, { x: 'date', y: 'value' }), dot(points, { x: 'date', y: 'value' })],
        scales: {
          x: { scale: scaleUtc, nice: true },
          y: { scale: scaleLinear, nice: true, grid: true, axis: { label: unit } },
        },
      }),
    [points, unit],
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {points.length < 2 ? (
        <Text style={styles.empty}>Log at least two workouts to see progress.</Text>
      ) : (
        <Chart definition={definition} height={200} color={colors.text} accessibilityLabel={`${title} over time`} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.sm },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  empty: { color: colors.textMuted, paddingVertical: spacing.lg, textAlign: 'center' },
});
```

`apps/mobile/src/features/exercises/components/exercise-charts.tsx`:

```tsx
import { buildProgressionSeries, type ExerciseSession, type ProgressionMetric } from '@workout/domain';
import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../../ui/theme';
import { ProgressionChart } from './progression-chart';

const CHARTS: readonly { metric: ProgressionMetric; title: string }[] = [
  { metric: 'estimatedOneRepMax', title: 'Estimated 1RM' },
  { metric: 'maxWeightKg', title: 'Max weight' },
  { metric: 'volume', title: 'Session volume' },
];

export function ExerciseCharts({ sessions }: { sessions: ExerciseSession[] }) {
  const series = useMemo(
    () => CHARTS.map((chart) => ({ ...chart, points: buildProgressionSeries(sessions, chart.metric) })),
    [sessions],
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {series.map(({ metric, title, points }) => (
        <ProgressionChart key={metric} title={title} unit="kg" points={points} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
});
```

`apps/mobile/src/features/exercises/components/exercise-session-list.tsx`:

```tsx
import type { ExerciseSession } from '@workout/domain';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../ui/empty-state';
import { formatDate } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';

export function ExerciseSessionList({ sessions }: { sessions: ExerciseSession[] }) {
  return (
    <FlatList
      data={sessions}
      keyExtractor={(session) => session.workoutId}
      contentContainerStyle={styles.content}
      ListEmptyComponent={<EmptyState message="No workouts with this exercise yet." />}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.date}>{formatDate(item.startedAt)}</Text>
          {item.sets
            .filter((set) => set.completedAt !== null)
            .map((set) => (
              <Text key={set.position} style={styles.set}>
                {set.type === 'warmup' ? 'W  ' : ''}
                {set.weightKg ?? 0} kg × {set.reps ?? 0}
              </Text>
            ))}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  date: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  set: { color: colors.text, fontSize: 15 },
});
```

- [ ] **Step 3: Write the exercise detail container**

`apps/mobile/app/exercise/[id].tsx`:

```tsx
import { computeExerciseRecords } from '@workout/domain';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useQuery } from '../../src/db/use-query';
import { ExerciseCharts } from '../../src/features/exercises/components/exercise-charts';
import { ExerciseRecordsView } from '../../src/features/exercises/components/exercise-records-view';
import { ExerciseSessionList } from '../../src/features/exercises/components/exercise-session-list';
import { getExerciseSessions } from '../../src/features/exercises/exercise-history';
import { getExercise } from '../../src/features/exercises/exercise-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { SegmentedControl } from '../../src/ui/segmented-control';
import { spacing } from '../../src/ui/theme';

type Tab = 'records' | 'charts' | 'history';

const TABS: readonly { value: Tab; label: string }[] = [
  { value: 'records', label: 'Records' },
  { value: 'charts', label: 'Charts' },
  { value: 'history', label: 'History' },
];

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useQuery((ctx) => getExercise(ctx, id), [id]);
  const sessions = useQuery((ctx) => getExerciseSessions(ctx, id), [id]);
  const [tab, setTab] = useState<Tab>('records');
  const records = useMemo(() => computeExerciseRecords(sessions), [sessions]);
  const finishedNewestFirst = useMemo(
    () => sessions.filter((session) => session.finishedAt !== null).sort((a, b) => b.startedAt - a.startedAt),
    [sessions],
  );

  if (!exercise) return <EmptyState message="Exercise not found." />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: exercise.name }} />
      <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      {tab === 'records' && <ExerciseRecordsView records={records} />}
      {tab === 'charts' && <ExerciseCharts sessions={sessions} />}
      {tab === 'history' && <ExerciseSessionList sessions={finishedNewestFirst} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
});
```

- [ ] **Step 4: Typecheck and verify on the phone**

Run: `cd apps/mobile && bunx tsc --noEmit && bunx vitest run`
Expected: PASS.

Manual check (after at least two finished workouts with Bench Press):
1. History lists workouts newest first; tapping one opens it with "Delete workout" and no timer.
2. Change a set weight in that past workout → Exercises → Bench Press → Records reflects the edit.
3. Charts tab draws three line charts with dates on x and readable light axis text on the dark card. If axis text is unreadable, adjust only the `color` prop of `<Chart>`.
4. History tab lists sessions with sets, warmups marked "W".
5. Delete a workout from History → it disappears and its sets stop counting in Records.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile
git commit -m "feat(mobile): add workout history and exercise records, charts and history"
```

---

### Task 15: Installable APK and full offline run

**Files:**
- Modify: none expected (configuration already in `eas.json` from Task 4)

**Interfaces:**
- Consumes: the complete app from Tasks 4–14
- Produces: a standalone `preview` APK installed on the phone that runs without Metro.

- [ ] **Step 1: Run the full automated suite from the root**

Run: `bun run test && bun run typecheck`
Expected: every workspace PASSes tests and typecheck.

- [ ] **Step 2: Build the preview APK (the human runs this)**

Ask the human to run from `apps/mobile` with the `!` prefix:

```bash
bunx eas-cli@latest build --profile preview --platform android
```

Expected: build finishes and prints an install URL/QR; installing it adds a standalone "Workout" app.

- [ ] **Step 3: Offline acceptance run**

With airplane mode ON, on the standalone app: create a routine, run a full workout (several exercises, warmups, a drop set), let the rest notification fire with the screen locked, finish, check the summary, then check History and an exercise's Records and Charts.
Expected: everything works with no network; data survives closing and reopening the app.

- [ ] **Step 4: Commit any fixes found during the run**

If the run required fixes, commit them with a `fix(mobile): ...` message describing the specific defect. If not, there is nothing to commit.
