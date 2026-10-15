# Workout App — Design Spec

Date: 2026-10-14
Status: Draft for review

## 1. Goal

A personal workout logger for Android, modeled on Strong, that replaces Strong
for the owner's next training session without data loss.

- Single user (the owner). No sharing, no multi-tenant features.
- Offline-first: logging must work with no network at the gym.
- Cloud backup with restore.
- Read-only web view for history, records, and charts from a PC.
- All editing happens on the phone.
- Priority: ship a usable v1 fast, iterate afterwards.

Success criterion: the owner can run a full training session on the app,
offline, and later see that session on the web.

## 2. Scope

### In v1

- Exercise library: seeded common exercises plus custom exercises.
- Routines: reusable templates of exercises.
- Live workout: log sets (weight, reps, type), mark sets done.
- "Previous" column showing the last performance of each exercise.
- Rest timer with a local notification that fires with the screen locked.
- Workout history, including editing past workouts.
- Per-exercise records: max weight, estimated 1RM, best set volume, max reps.
- Per-exercise progression charts.
- One-way sync phone → cloud, restore cloud → empty phone.
- Read-only web dashboard.

### Out of v1

Plate calculator, body measurements, supersets, CSV export, routine sharing,
pounds as a unit, editing from the web.

## 3. Architecture

Bun workspaces monorepo:

```
workout-app/
├── apps/
│   ├── mobile/      Expo SDK 57 (React Native 0.86.3), expo-router
│   │                expo-sqlite + Drizzle ORM (source of truth)
│   │                expo-notifications (rest timer)
│   │                expo-secure-store (auth session)
│   │                @tanstack/charts/react-native + react-native-svg 15.15.4
│   └── web/         Vite + React + TanStack Router + TanStack Query
│                    @tanstack/charts (/react entry), Supabase JS (read-only)
├── packages/
│   └── domain/      Pure TypeScript: entity types, record calculations,
│                    chart series builders, sync engine with ports
└── supabase/        SQL migrations, RLS policies
```

Rules:

- `packages/domain` has no dependency on React, Expo, SQLite, or Supabase.
  Both apps use it, so records and charts compute identically on both sides.
- The sync engine lives in `packages/domain` and talks to storage only through
  two ports: `LocalStore` and `RemoteStore`. The mobile app provides the
  SQLite and Supabase adapters.
- The web app never writes data.

Fallback: if a React Native library fails to resolve under Bun's isolated
installs, set `linker = "hoisted"` in `bunfig.toml`.

## 4. Data Model

Identical tables in SQLite (phone) and Postgres (cloud). Postgres adds
`user_id uuid not null default auth.uid() references auth.users`.

| Table | Columns |
|---|---|
| `exercises` | `id`, `name`, `equipment` (`barbell` \| `dumbbell` \| `machine` \| `cable` \| `bodyweight` \| `other`), `muscle_group`, `is_custom` |
| `routines` | `id`, `name`, `notes`, `position` |
| `routine_exercises` | `id`, `routine_id` → routines, `exercise_id` → exercises, `position`, `target_sets`, `rest_seconds` |
| `workouts` | `id`, `routine_id` → routines (nullable), `name`, `started_at`, `finished_at` (nullable), `notes` |
| `workout_exercises` | `id`, `workout_id` → workouts, `exercise_id` → exercises, `position`, `rest_seconds` |
| `sets` | `id`, `workout_exercise_id` → workout_exercises, `position`, `weight_kg` (nullable until completed), `reps` (nullable until completed), `type` (`normal` \| `warmup` \| `drop` \| `failure`), `completed_at` (nullable) |

Every table also has `created_at`, `updated_at`, `deleted_at` (nullable).

Decisions:

- **Client-generated UUIDs.** Rows can be created offline with no server round trip.
- **Timestamps.** SQLite stores epoch milliseconds as integers; Postgres stores
  `timestamptz`. Adapters convert at the boundary.
- **Every write sets `updated_at`.** The repository layer owns this; no write
  path bypasses it.
- **Soft deletes only.** Deleting sets `deleted_at` and `updated_at`. Deleting a
  workout or routine cascades the soft delete to its children. No hard purge in v1.
- **A workout copies its routine.** Starting a routine creates `workout_exercises`
  copied from `routine_exercises`. Later routine edits never change history.
  `routine_id` only records origin and is nullable (free workouts, deleted routines).
- **Weight is always kilograms** (`weight_kg`, real). Bodyweight exercises log
  added weight, `0` when none.
- **Records are derived, never stored**, so editing a past set can never leave a
  stale record behind.
- **Seed exercises** ship with fixed UUIDs and sync like any other row.
- **One active workout at a time:** at most one workout with `finished_at` null
  and `deleted_at` null.

## 5. Domain Rules (`packages/domain`)

A set **counts** toward records and charts when all of the following hold:
`completed_at` is set, `type` is not `warmup`, `reps >= 1`, and the set, its
workout exercise, and its workout are not deleted, and the workout is finished.

| Metric | Definition |
|---|---|
| Max weight | Max `weight_kg` over counting sets |
| Estimated 1RM | Epley: `weight_kg × (1 + reps / 30)`, `weight_kg` when `reps = 1`; only sets with `reps` 1–12; max over those |
| Best set volume | Max `weight_kg × reps` over counting sets |
| Max reps | Max `reps` over counting sets |
| Session volume | Sum of `weight_kg × reps` over counting sets of one exercise in one workout |

Chart series (one point per finished workout containing the exercise, ordered by
`started_at`): best estimated 1RM, max weight, session volume.

New records: when a workout finishes, compare its metrics per exercise against
all earlier finished workouts; any strictly greater value is a new record shown
in the workout summary.

"Previous" column: for each exercise in the active workout, the completed,
non-deleted sets of any type (warmups included) from the most recent finished
workout containing that exercise, regardless of routine, matched by set
`position`.

## 6. Sync

### Triggers

- On finishing a workout.
- On app launch and return to foreground.
- Manual "Sync now" in Settings.

Offline is a no-op: data stays in SQLite until the next trigger.

### Push algorithm

Local table `sync_state(table_name, cursor)` holds one `updated_at` cursor per table.

```
for table in [exercises, routines, routine_exercises,
              workouts, workout_exercises, sets]:
  loop:
    rows = select where updated_at >= cursor
           order by updated_at, id limit 500
    if rows empty: break
    remote.upsert(table, rows, onConflict: id)
    cursor = max(updated_at in rows)
    if rows.length < 500: break
```

- Parent tables sync before children so Postgres foreign keys never reject a row.
- The cursor advances only after a successful batch. A failure stops the run;
  the next run resumes from the last committed cursor.
- Upserts by `id` are idempotent, so re-sending rows (including rows at the
  cursor boundary from `>=`) is harmless. Rows may be sent twice; no row is lost.
- A cursor is used instead of a per-row dirty flag: a row edited while its
  upload is in flight gets a newer `updated_at` and is picked up by the next run.
- Clock skew is irrelevant: only the phone writes and compares timestamps.
- Active (unfinished) workouts sync too; the web filters on `finished_at`.

### Restore

"Restore from cloud" downloads every table in parent-first order and inserts
locally, then sets each cursor to that table's max `updated_at`. It is enabled
only when the local database has no user rows, so restore never merges.

### Server

- Supabase Postgres with the mirrored schema and foreign keys.
- RLS on every table: select, insert, and update allowed only where
  `user_id = auth.uid()`. No delete policy (soft deletes are updates).

### Auth

Supabase email + password. The mobile app logs in once and persists the session
in `expo-secure-store`. The web app logs in with the same account.

### Status

Settings shows last successful sync time, pending row count, and the last error.
Sync errors never block logging.

## 7. Screens

### Mobile (tabs)

- **Train:** "Start empty workout", routine list, create/edit routine, routine
  preview with "Start".
- **Active workout** (full screen): one card per exercise with rows
  `SET | PREVIOUS | KG | REPS | ✓`; add set; add exercise; tap the set number to
  change type (W / D / F); checking a set sets `completed_at` and starts the rest
  timer; timer bar with −15 s / +15 s / Skip; "Finish" shows a summary (duration,
  total volume, new records) and triggers sync; "Discard" soft-deletes the workout.
- **History:** finished workouts by date → detail → edit.
- **Exercises:** searchable, filterable library → exercise detail with
  Records, Charts, and History tabs; create custom exercise.
- **Settings:** sync status, Sync now, login/logout, restore, default rest time
  (default 120 s; per-routine-exercise `rest_seconds` overrides it).

### Web

Login → Dashboard (workouts per week, recent workouts) → Exercise detail (same
records and charts as mobile) → History.

## 8. Error Handling

- Every active-workout change is written to SQLite immediately. If the app is
  killed mid-workout, relaunch resumes the active workout.
- Rest timer: on start, schedule a local notification at the end time; cancel or
  reschedule on Skip / ±15 s. The in-app countdown derives from the stored end
  timestamp. If notification permission is denied, the in-app timer still works.
- Sync failures are recorded in Settings and retried on the next trigger.

## 9. Testing

Strict TDD for logic.

- `packages/domain`: Vitest unit tests for every metric, the counting rule, new
  record detection, the previous-column lookup, and chart series.
- Sync engine: Vitest with in-memory `LocalStore` / `RemoteStore` fakes covering
  parent-first ordering, batching, failure mid-run and resume, idempotent resend,
  and an edit during an in-flight upload.
- Mobile repositories: tested in Node against the same Drizzle schema and
  migrations on `better-sqlite3`, covering `updated_at` stamping and cascading
  soft deletes.
- UI: verified manually on the device in v1.

## 10. Delivery

- Development: Expo development build on the phone.
- Install: Android APK from an EAS Build `preview` profile, sideloaded. No Play Store.
- Web: static Vite build on Vercel with Supabase URL and anon key as environment variables.

## 11. Risks

- TanStack Charts 1.0 shipped 2026-10-05; few examples exist yet.
- Bun isolated installs may break a React Native library; fallback in §3.
- Supabase free-tier projects pause after inactivity; the phone keeps working
  and sync resumes once the project is restored.
