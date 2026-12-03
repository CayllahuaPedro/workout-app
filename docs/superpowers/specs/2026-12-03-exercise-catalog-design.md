# Exercise Catalog with Images and Filters — Design Spec

Date: 2026-12-03
Status: Draft for review
Builds on: `2026-10-14-workout-app-design.md` (offline mobile app, branch `feat/offline-mobile-app`)

## 1. Intent

The owner builds routines on the phone and loses time finding exercises. The
picker is a text-only list of 40 names; the owner has to read every row to know
which exercise it is, and the library is missing exercises they do.

Goal: while building a routine, the owner recognizes an exercise **at a glance
from its picture** and narrows the list **by muscle group and equipment** in
one or two taps. Minimum time spent looking for an exercise.

## 2. Goals, non-goals, anti-goals

Goals
- Replace the 40 hand-written seed exercises with a curated catalog of about
  300 strength exercises, each with a thumbnail image.
- Every exercise shows its thumbnail, muscle group and equipment in the list.
- Filter by muscle group and by equipment (combinable with each other and with
  text search) in both the exercise picker and the Exercises tab.
- Creating a custom exercise is reachable from the picker and from the top of
  the Exercises tab (today the only entry is a button at the very end of the
  Exercises tab list).
- Existing user data (routines, workouts, history, custom exercises) survives
  the upgrade untouched.

Non-goals
- Visual redesign of the app (separate, later piece of work).
- Instructions, secondary muscles, difficulty level, or animations per
  exercise.
- Images for custom exercises (no camera/gallery upload).
- Downloading anything at runtime.
- Translating exercise names (the UI is English).

Anti-goals (failure even if it "works")
- Anything that needs network to show images or the catalog. The app must stay
  fully offline from the first launch.
- An upgrade that breaks or orphans existing routines/workouts that point at
  the current 40 seed exercise IDs.
- A picker that is slower to use than today (e.g. keyboard popping up and
  hiding the images, filters that need more than one tap each).

## 3. Constraints

- Offline-first: catalog data and images ship inside the APK.
- APK growth budget for images: **≤ 10 MB** total. Measure after generation;
  if over, lower image resolution/quality before cutting exercises.
- Data source: [free-exercise-db](https://github.com/yuhonas/free-exercise-db),
  Unlicense (public domain). 800+ exercises, two JPEGs each (`<id>/0.jpg`,
  `<id>/1.jpg`), fields include `name`, `equipment`, `primaryMuscles`,
  `category`, `images`.
- Stack stays as is: Expo SDK 57, expo-router, expo-sqlite + Drizzle, existing
  repository/test patterns in `apps/mobile/src/features/exercises/`.
- Code style rules: hooks live in `.ts` files only; no redundant comments.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Curated catalog bundled in the app** (~300 exercises, one small WebP thumbnail each) | Fully offline from install, simple; fewer exercises than the full dataset — gaps covered by custom exercises | **Chosen by the owner** |
| B. Full 800+ catalog, images downloaded once on Wi-Fi and cached | More exercises; first use needs network, depends on GitHub hosting, partial-download handling, much more complexity | Rejected: conflicts with offline-first |
| C. No photos: equipment icons + muscle colors | Cheapest; cannot tell apart exercises with the same muscle and equipment (e.g. flat vs incline barbell press), which is the actual problem | Rejected |

## 5. Design

### 5.1 Catalog generation (build-time, committed output)

A script, `apps/mobile/scripts/build-exercise-catalog.ts`, run manually with
Bun (not part of the app build):

1. Downloads `dist/exercises.json` from free-exercise-db (pinned to a specific
   commit SHA recorded in the script).
2. Selects exercises: `category` in {`strength`, `powerlifting`}, has at least
   one image, equipment maps to an app equipment value (5.2), primary muscle
   maps to an app muscle group (5.2). Target about 300; the exact filter
   tuning is the builder's call within the 10 MB budget.
3. Downloads image `0.jpg` for each selected exercise, resizes to a square-ish
   thumbnail (~256 px longest side) and encodes WebP, writing
   `apps/mobile/assets/exercises/<slug>.webp`.
4. Writes `apps/mobile/src/features/exercises/catalog/exercise-catalog.ts`: a
   generated, typed array of `{ id, slug, name, equipment, muscleGroup }`, plus
   a generated image map `slug → require('…/<slug>.webp')` (Metro needs static
   `require` calls).

Generated files and images are committed. The script is idempotent and stable
(same input SHA → same output), so a re-run produces no diff.

IDs: each catalog exercise gets a **deterministic UUID derived from its
free-exercise-db id** (e.g. UUIDv5 with a fixed namespace), so re-generating
never changes IDs already stored on phones.

### 5.2 Fixed vocabularies

Equipment keeps the existing six values (`barbell`, `dumbbell`, `machine`,
`cable`, `bodyweight`, `other`). Dataset mapping (builder's call where not
listed): `body only → bodyweight`, `e-z curl bar → barbell`,
`kettlebells / bands / medicine ball / exercise ball / other → other`,
`foam roll` and `null` → excluded.

Muscle group becomes a fixed list instead of free text:
`chest, back, shoulders, biceps, triceps, forearms, quads, hamstrings, glutes,
calves, core, other`.
Dataset mapping: `lats, middle back, lower back, traps → back`;
`quadriceps → quads`; `abdominals → core`; `abductors, adductors → glutes`
(builder may refine); others map by name.

### 5.3 Data model and migration

New Drizzle migration `0001_…`:
- `exercises.image_key` — text, nullable. Catalog slug for built-in
  exercises; `NULL` for custom ones.
- `exercises.muscle_group` keeps its column but is now constrained in code to
  the fixed list (TypeScript enum like `EQUIPMENT`).

Data migration (runs once, in the migration or at startup before seeding):
1. **The 40 existing seed exercises keep their IDs.** A hand-written mapping
   table `legacySeedId → catalog dataset id` updates each one: equipment,
   muscle group and `image_key` from the catalog entry. The owner's familiar
   name is kept (owner decision, 2026-12-03), and fresh installs use the
   legacy names too. Routines and workouts that reference them keep working.
   - The matching catalog entry is then **not inserted again** (the legacy ID
     stands in for it), so there are no duplicates.
   - If a legacy seed has no good catalog match, it keeps its name, gets a
     mapped muscle group, and `image_key = NULL`.
2. Custom exercises: free-text muscle groups are normalized by
   case-insensitive match against the fixed list and the old seed values
   (`Legs → quads`, `Abs/Core → core`, …); anything unmatched becomes `other`.
3. Seeding: `seedExercises` inserts the generated catalog with
   `onConflictDoNothing` as today (idempotent on every launch).

Soft-deleted rows are left alone.

### 5.4 Repository

`listExercises(ctx, filter)` gains `muscleGroup?: MuscleGroup` alongside
`search` and `equipment`; all three combine with AND. Search stays a
case-insensitive substring on name.

`createExercise` takes `muscleGroup: MuscleGroup` (picker instead of free
text). `image_key` is always `NULL` for custom exercises.

### 5.5 UI

Exercise row (used by the picker and the Exercises tab):
- Left: thumbnail (~56 px, rounded). Custom exercises and catalog entries
  without image show a placeholder built from the equipment (icon or
  initials) — builder's call, must be visually distinct from a photo.
- Right: name (one line, ellipsized), then `muscle · equipment`.

Exercise picker modal (routine editor and live workout):
- Header: search field (**no autofocus**, so the keyboard doesn't cover the
  images), Close button, and a "New exercise" action.
- Below: one horizontal chip row for muscle group and one for equipment, each
  with an "All" chip; one tap selects, tapping the selected chip returns to
  All.
- "New exercise" opens the existing `exercise/new` flow; on save, the new
  exercise is picked immediately for the routine/workout that opened it.
- Filter state resets when the picker closes.

Exercises tab: same filters and row; "Create exercise" moves from the list
footer to the header (e.g. header-right button).

Exercise detail screen (`exercise/[id]`): shows the larger image at the top
when the exercise has one.

New-exercise screen: muscle group becomes chips from the fixed list instead of
a text field.

### 5.6 Decisions settled after builder review (author's calls)

These override any looser wording above.

1. **"New exercise" inside the picker:** the picker is an RN `<Modal>`, so a
   pushed route would render behind it. The picker gets an in-modal
   "create" view instead: the form is extracted into a shared
   `ExerciseForm` component used by both `exercise/new` and the picker. On
   save inside the picker, the new exercise's id goes straight to `onPick`.
2. **Legacy seeds vs catalog twins:** the legacy mapping table is a static
   module. `seedExercises` always skips catalog entries claimed by a legacy
   mapping, whether or not the legacy row is soft-deleted. An exercise the
   owner deleted stays deleted.
3. **Detail-screen image:** reuses the same ~256 px WebP. No second asset.
4. **Where the data migration runs:** a JS startup step right after
   `useMigrations` succeeds and before children render, gated by a
   persisted "catalog migration done" flag (settings table or equivalent),
   wrapped in a transaction. The SQL migration only adds `image_key`.
5. **Custom exercises that duplicate catalog names:** left alone. No
   merging and no repointing of references. The owner can delete their own
   duplicates.
6. **Muscle group storage:** stored lowercase from the fixed list and
   capitalized for display. Today only `exercise-row.tsx` and
   `exercise/new.tsx` read `muscleGroup`; nothing in `packages/domain`
   or the charts uses it.

## 6. Testing

Strict TDD, Vitest, following existing repository tests:
- Vocabulary mapping functions (dataset → app equipment/muscle) — unit tests.
- Migration: a DB seeded with the old 40 seeds plus routines/workouts
  referencing them and custom exercises with free-text muscles → after
  migration, IDs unchanged, references intact, fields updated, no duplicate
  catalog entries, unmatched muscles → `other`.
- `listExercises` with muscle + equipment + search combinations.
- Generated catalog sanity test: unique IDs and slugs, every `image_key` has a
  matching entry in the image map, all vocabularies valid.
- Catalog script: tested on a small fixture JSON (selection + mapping), no
  network in tests.

Manual: install a preview APK over the current one on the owner's phone and
confirm existing routines and history are intact and images show offline.

## 7. Left to the builder

- Exact selection filter tuning to land near 300 exercises within 10 MB.
- Image library for resizing in the script (e.g. `sharp`) and image component
  in the app (`expo-image` or RN `Image`).
- Placeholder visual for exercises without images.
- Exact legacy-seed → catalog mapping table (40 entries), with a reviewed
  justification for any seed left without a match.
- Whether the data migration lives in the SQL migration or in a startup step,
  as long as it runs exactly once and is tested.
