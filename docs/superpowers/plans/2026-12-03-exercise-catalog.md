# Exercise Catalog with Images and Filters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 40 text-only seed exercises with a ~300-exercise offline catalog with thumbnails, and let the owner filter by muscle group and equipment and create custom exercises from inside the picker.

**Architecture:** A Bun script turns free-exercise-db into committed WebP thumbnails plus a generated TypeScript catalog. A one-time, flag-gated startup step rewrites the 40 legacy seed rows in place (same IDs) and then seeds the catalog. Filtering is a pure function shared by the picker and the Exercises tab.

**Tech Stack:** Expo SDK 57, expo-router, expo-sqlite + Drizzle (sql.js in tests), Vitest, Bun, `sharp` (script only), RN `Image` (no new native modules).

**Spec:** `docs/superpowers/specs/2026-12-03-exercise-catalog-design.md`

All paths below are relative to `apps/mobile/` unless they start with `docs/`.

## Global Constraints

- Offline-first: catalog data and images ship inside the APK; nothing downloads at runtime.
- Image budget: total of `assets/exercises/*.webp` ≤ 10 MB; one image per exercise from dataset `0.jpg`, ~256 px longest side, WebP.
- Data source: free-exercise-db, pinned to one commit SHA recorded in the script.
- Selection: `category` in {`strength`, `powerlifting`}, has an image, equipment and primary muscle both map; target about 300.
- Equipment stays `barbell, dumbbell, machine, cable, bodyweight, other`. Mapping: `body only → bodyweight`, `e-z curl bar → barbell`, `kettlebells | bands | medicine ball | exercise ball | other → other`, `foam roll | null → excluded`; `barbell, dumbbell, machine, cable` map to themselves.
- Muscle groups (stored lowercase, displayed capitalized): `chest, back, shoulders, biceps, triceps, forearms, quads, hamstrings, glutes, calves, core, other`. Dataset mapping: `lats | middle back | lower back | traps → back`, `quadriceps → quads`, `abdominals → core`, `abductors | adductors → glutes`, others by identical name; anything else → excluded.
- Catalog IDs: UUIDv5 of the dataset id under the fixed namespace `6f1c2a1e-9b0e-4d6b-8a39-0d6a0c8f4e21`.
- The 40 legacy seed IDs never change; a catalog entry claimed by a legacy mapping is never inserted, even if the legacy row is soft-deleted.
- Custom exercises: `image_key = NULL`; existing free-text muscle groups normalize to the fixed list, unmatched → `other`. No merging of duplicates.
- Picker search field has no autofocus; filter state resets when the picker closes.
- Hooks live in `.ts` files only; no redundant comments; no backticks in conditional styles.

## Review Focus

1. Owner upgrades with routines and finished workouts pointing at legacy seeds → all references still resolve, history and records unchanged (Task 5 test `keeps references to legacy seeds intact`).
2. App killed mid-migration, or startup runs the step twice → no duplicates, no half-rewritten rows (Task 5 tests `is idempotent` and `rolls back on failure`).
3. Custom exercise with empty or odd muscle text (`''`, `'  ABS '`, `'Legs'`) → lands in a valid group (Task 2 test `normalizes free-text muscle groups`).
4. Filters plus search that match nothing → list empty but "New exercise" still reachable (Task 7 manual check, and Task 6 test `returns empty when nothing matches`).
5. A catalog entry whose image file is missing → placeholder instead of a crash (Task 3 sanity test `every catalog entry has an image file`; Task 7 thumbnail falls back when the lookup returns undefined).

---

### Task 1: Separate development app variant

Lets the owner run a live-reload dev build next to the installed app without replacing it or its data. Today both variants share `com.peter.workout`.

**Files:**
- Create: `src/app-variant.ts`, `src/app-variant.test.ts`, `app.config.ts`
- Modify: `eas.json` (development profile gets `"env": { "APP_VARIANT": "development" }`)

**Interfaces:**
- Produces: `resolveAppIdentity(variant: string | undefined): { name: string; androidPackage: string }`

- [ ] **Step 1: Write the failing test**

```ts
it('keeps the production identity by default', () => {
  expect(resolveAppIdentity(undefined)).toEqual({ name: 'Workout', androidPackage: 'com.peter.workout' });
});
it('uses a separate identity for development', () => {
  expect(resolveAppIdentity('development')).toEqual({ name: 'Workout Dev', androidPackage: 'com.peter.workout.dev' });
});
```

- [ ] **Step 2: Run `bun run test src/app-variant.test.ts`** — Expected: FAIL (module not found).
- [ ] **Step 3: Implement `resolveAppIdentity` in `src/app-variant.ts`**, then `app.config.ts` exporting `({ config }) => ({ ...config, name, android: { ...config.android, package } })` using `process.env.APP_VARIANT`. Keep `app.json` as the base.
- [ ] **Step 4: Run tests and `bunx expo config --type public`** — Expected: PASS; config shows `com.peter.workout`. With `APP_VARIANT=development` it shows `com.peter.workout.dev`.
- [ ] **Step 5: Commit** — `chore(mobile): add development app variant with its own package`

### Task 2: Fixed vocabularies and mapping

**Files:**
- Modify: `src/db/schema.ts` (add `MUSCLE_GROUPS`, `MuscleGroup`)
- Create: `src/features/exercises/vocabulary.ts`, `src/features/exercises/vocabulary.test.ts`

**Interfaces:**
- Produces:
  - `MUSCLE_GROUPS` (readonly tuple in the Global Constraints order) and `type MuscleGroup`
  - `mapDatasetEquipment(value: string | null): Equipment | null`
  - `mapDatasetMuscle(value: string): MuscleGroup | null`
  - `normalizeMuscleGroup(text: string): MuscleGroup`
  - `formatMuscleGroup(group: MuscleGroup): string`

- [ ] **Step 1: Write the failing tests**

```ts
it.each([['body only', 'bodyweight'], ['e-z curl bar', 'barbell'], ['kettlebells', 'other'], ['bands', 'other'], ['cable', 'cable'], ['foam roll', null], [null, null]])(
  'maps dataset equipment %s', (input, expected) => expect(mapDatasetEquipment(input)).toBe(expected));
it.each([['lats', 'back'], ['lower back', 'back'], ['quadriceps', 'quads'], ['abdominals', 'core'], ['adductors', 'glutes'], ['chest', 'chest'], ['neck', null]])(
  'maps dataset muscle %s', (input, expected) => expect(mapDatasetMuscle(input)).toBe(expected));
it('normalizes free-text muscle groups', () => {
  expect(normalizeMuscleGroup('Chest')).toBe('chest');
  expect(normalizeMuscleGroup('  ABS ')).toBe('core');
  expect(normalizeMuscleGroup('Legs')).toBe('quads');
  expect(normalizeMuscleGroup('Glutes')).toBe('glutes');
  expect(normalizeMuscleGroup('')).toBe('other');
  expect(normalizeMuscleGroup('Neck')).toBe('other');
});
it('formats for display', () => expect(formatMuscleGroup('hamstrings')).toBe('Hamstrings'));
```

- [ ] **Step 2: Run `bun run test src/features/exercises/vocabulary.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implement.** `normalizeMuscleGroup` trims and lowercases, then tries an exact group, then `mapDatasetMuscle`, then aliases `legs → quads`, `abs → core`, else `other`.
- [ ] **Step 4: Run tests** — Expected: PASS.
- [ ] **Step 5: Commit** — `feat(mobile): add fixed muscle groups and dataset vocabulary mapping`

### Task 3: Catalog generation script and generated catalog

**Files:**
- Create: `scripts/catalog/select-catalog.ts`, `scripts/catalog/select-catalog.test.ts`, `scripts/catalog/fixtures/dataset-sample.json`, `scripts/build-exercise-catalog.ts`
- Generated and committed: `src/features/exercises/catalog/exercise-catalog.ts`, `src/features/exercises/catalog/exercise-images.ts`, `assets/exercises/<slug>.webp`
- Create: `src/features/exercises/catalog/exercise-catalog.test.ts`
- Modify: `vitest.config.ts` (include `scripts/**/*.test.ts`), `package.json` (devDependency `sharp`, script `"catalog:build": "bun scripts/build-exercise-catalog.ts"`)

**Interfaces:**
- Consumes: Task 2 mapping functions.
- Produces:
  - `interface CatalogExercise { id: string; datasetId: string; slug: string; name: string; equipment: Equipment; muscleGroup: MuscleGroup }`
  - `EXERCISE_CATALOG: readonly CatalogExercise[]` (sorted by name)
  - `getExerciseImage(imageKey: string | null): ImageSourcePropType | undefined` in `exercise-images.ts` (static `require` map)
  - `selectCatalog(dataset: DatasetExercise[]): CatalogExercise[]` and `catalogId(datasetId: string): string`

- [ ] **Step 1: Write failing tests for `selectCatalog`** against an 8-entry fixture: one `stretching`, one with no images, one `foam roll`, one with primary muscle `neck`, and four valid entries (one `body only`, one `lats`).

```ts
it('keeps only strength or powerlifting entries with image and mapped vocab', () => {
  expect(selectCatalog(sample).map((e) => e.datasetId)).toEqual([/* the four valid ids, name-sorted */]);
});
it('maps vocabularies and derives slug from the dataset id', () => {
  const pullUp = selectCatalog(sample).find((e) => e.datasetId === 'Pullups')!;
  expect(pullUp).toMatchObject({ equipment: 'bodyweight', muscleGroup: 'back', slug: 'pullups' });
});
it('derives stable UUIDv5 ids', () => {
  expect(catalogId('Pullups')).toBe(catalogId('Pullups'));
  expect(catalogId('Pullups')).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
```

- [ ] **Step 2: Run `bun run test scripts/catalog`** — Expected: FAIL.
- [ ] **Step 3: Implement `selectCatalog` and `catalogId`.** Use `node:crypto` SHA-1 UUIDv5 with the namespace from Global Constraints. The slug is the lowercased dataset id with non-alphanumerics replaced by `-`.
- [ ] **Step 4: Run tests** — Expected: PASS.
- [ ] **Step 5: Implement `scripts/build-exercise-catalog.ts`.** Fetch `dist/exercises.json` at the pinned SHA, then run `selectCatalog`. For each entry, fetch `images[0]` and resize it with `sharp` to fit 256 px WebP (quality ~70). Write the assets and the two generated files with a `// Generated by scripts/build-exercise-catalog.ts` header. Print the count and the total bytes. Clear `assets/exercises/` before writing, so a rerun leaves no stale files.
- [ ] **Step 6: Run `bun run catalog:build`.** Expected: about 300 entries, total ≤ 10 MB. If it's over the budget, lower the quality or size first, not the count. Run it a second time: `git status` must show no changes.
- [ ] **Step 7: Write the generated-catalog sanity test:** unique `id`, `slug` and `datasetId`; every `equipment` is in `EQUIPMENT`; every `muscleGroup` is in `MUSCLE_GROUPS`. For `every catalog entry has an image file`, assert with `fs.existsSync` that `assets/exercises/${slug}.webp` exists for each entry.
- [ ] **Step 8: Run the full mobile tests** — Expected: PASS.
- [ ] **Step 9: Commit** — `feat(mobile): generate offline exercise catalog with thumbnails`

### Task 4: Schema migration and repository filters

**Files:**
- Modify: `src/db/schema.ts` (`imageKey: text('image_key')`, `muscleGroup: text('muscle_group', { enum: MUSCLE_GROUPS })`)
- Generated: `drizzle/0001_*.sql` plus meta, via `bun run db:generate`; update `drizzle/migrations.js` to import `m0001`
- Modify: `src/features/exercises/exercise-repository.ts`, its test, `test/fixtures.ts` (`muscleGroup: 'other'`)

**Interfaces:**
- Consumes: `CatalogExercise`, `MuscleGroup`.
- Produces:
  - `ExerciseFilter { search?: string; equipment?: Equipment; muscleGroup?: MuscleGroup }`
  - `NewExercise { name: string; equipment: Equipment; muscleGroup: MuscleGroup }`
  - `seedExercises(ctx: RepoContext, catalog: readonly CatalogExercise[], claimedDatasetIds: ReadonlySet<string>): void`. Inserts `imageKey = slug` and `isCustom = false`, skips claimed entries, uses `onConflictDoNothing`.
  - `Exercise` now has `imageKey: string | null`.

- [ ] **Step 1: Write failing tests:** `filters by muscle group`; `combines search, equipment and muscle group`; `seeds the catalog once with image keys`; `skips catalog entries claimed by legacy seeds`; `creates custom exercises without image`.
- [ ] **Step 2: Run `bun run test src/features/exercises/exercise-repository.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Update the schema, run `bun run db:generate`, and implement the repository changes.** The SQL must only `ALTER TABLE exercises ADD image_key text`. Delete `seed-exercises.ts` and move its 40 IDs into Task 5's map.
- [ ] **Step 4: Run `bun run test && bun run typecheck`** — Expected: PASS. Typecheck will flag `app/_layout.tsx` and `app/exercise/new.tsx`. Patch them minimally (temporary `normalizeMuscleGroup` on the text field, and seed with an empty claimed set); Tasks 5 and 7 replace these patches.
- [ ] **Step 5: Commit** — `feat(mobile): add image key and muscle group filter to exercises`

### Task 5: Legacy seed migration and startup step

**Files:**
- Create: `src/features/exercises/catalog/legacy-seed-map.ts`, `src/features/exercises/catalog/prepare-exercise-library.ts`, `prepare-exercise-library.test.ts`, `test/legacy-seeds.ts` (the old 40 rows as test data, copied from the deleted `seed-exercises.ts` at `de2fbb5`)
- Modify: `app/_layout.tsx` (call `prepareExerciseLibrary(appContext)` in place of `seedExercises`)

**Interfaces:**
- Consumes: `seedExercises`, `EXERCISE_CATALOG`, `normalizeMuscleGroup`, `getSetting`/`setSetting`.
- Produces:
  - `interface LegacySeedMapping { legacyId: string; datasetId: string | null; muscleGroup: MuscleGroup }`
  - `LEGACY_SEED_MAP: readonly LegacySeedMapping[]` (40 entries, one per old seed id)
  - `prepareExerciseLibrary(ctx: RepoContext, catalog?: readonly CatalogExercise[], legacyMap?: readonly LegacySeedMapping[]): void`. Defaults are the real catalog and map. The setting key is `catalog_migration_v1`.

Behavior, all inside one `db.transaction`, only while the flag is unset:
1. For each mapping whose `legacyId` row exists: if `datasetId` is set, copy `name`, `equipment`, `muscleGroup` and `imageKey = slug` from the catalog entry; if not, set only `muscleGroup` from the mapping. Bump `updatedAt` and keep `deletedAt` as is.
2. For custom rows, set `muscleGroup = normalizeMuscleGroup(muscleGroup)`.
3. Set the flag.

Outside the flag, on every launch, call `seedExercises(ctx, catalog, claimed)`, where `claimed` holds every non-null `datasetId` in the map.

- [ ] **Step 1: Write the `LEGACY_SEED_MAP` tests:** 40 entries; IDs equal to the old seed IDs; every non-null `datasetId` exists in `EXERCISE_CATALOG`; no `datasetId` is used twice.
- [ ] **Step 2: Write the `prepareExerciseLibrary` tests.** Each one starts with the old 40 seeded the old way (raw insert of `test/legacy-seeds.ts` with capitalized muscle groups).
  - `rewrites legacy seeds in place from the catalog`
  - `keeps references to legacy seeds intact`: a routine and a `logWorkout` session on legacy Bench Press are still resolvable by the same ID, and `getExerciseSessions` returns the same sets.
  - `does not insert catalog twins of legacy seeds`
  - `keeps a soft-deleted legacy seed deleted and its twin absent`
  - `normalizes custom muscle groups`: `'Legs'` becomes `quads` and `'Neck'` becomes `other`.
  - `is idempotent`: running it twice gives the same row count and the same `updatedAt`.
  - `rolls back on failure`: a map entry whose `datasetId` is missing from the catalog makes it throw, rows are unchanged, and the flag is unset.
  - `fresh install seeds the full catalog minus claimed twins plus the legacy ids`
- [ ] **Step 3: Run the tests** — Expected: FAIL.
- [ ] **Step 4: Write `LEGACY_SEED_MAP`.** Match each old seed to the closest catalog entry by name and equipment. Where there's no faithful match, use `datasetId: null` and record the reason in the task report, not in a code comment.
- [ ] **Step 5: Implement `prepareExerciseLibrary` and wire it into `_layout.tsx`.**
- [ ] **Step 6: Run `bun run test && bun run typecheck`** — Expected: PASS.
- [ ] **Step 7: Commit** — `feat(mobile): migrate legacy seed exercises onto the catalog`

### Task 6: Shared filtering logic and filter chips

**Files:**
- Create: `src/features/exercises/exercise-filter.ts`, `exercise-filter.test.ts`, `src/features/exercises/components/muscle-group-chips.tsx`
- Modify: `src/features/exercises/components/equipment-chips.tsx` (tapping the selected chip goes back to All when `allowAll`)

**Interfaces:**
- Produces:
  - `filterExercises(exercises: readonly Exercise[], filter: ExerciseFilter & { excludeIds?: readonly string[] }): Exercise[]`. Search is case-insensitive substring on a trimmed query, all filters combine with AND, and input order is kept.
  - `toggleFilter<T>(current: T | undefined, tapped: T | undefined): T | undefined`
  - `<MuscleGroupChips value onChange allowAll />`, mirroring `EquipmentChips` and showing labels via `formatMuscleGroup`

- [ ] **Step 1: Write failing tests:** `combines search, equipment and muscle group`; `excludes given ids`; `returns empty when nothing matches`; `toggleFilter selects a new value`; `toggleFilter clears when tapping the selected value`.
- [ ] **Step 2: Run `bun run test src/features/exercises/exercise-filter.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implement both functions and the chips** (both chip rows use `toggleFilter` when `allowAll`).
- [ ] **Step 4: Run tests and typecheck** — Expected: PASS.
- [ ] **Step 5: Commit** — `feat(mobile): add combined exercise filters and muscle group chips`

### Task 7: Thumbnails, picker, form and screens

**Files:**
- Create: `src/features/exercises/components/exercise-thumbnail.tsx`, `src/features/exercises/components/exercise-form.tsx`
- Modify: `exercise-row.tsx`, `exercise-picker-modal.tsx`, `app/exercise/new.tsx`, `app/exercise/[id].tsx`, `app/(tabs)/exercises.tsx`, `src/features/routines/components/routine-editor.tsx`, `app/workout/[id].tsx` (only if picker props change)

**Interfaces:**
- Consumes: `getExerciseImage`, `filterExercises`, `toggleFilter`, `MuscleGroupChips`, `EquipmentChips`, `createExercise`, `attemptMutation`, `formatMuscleGroup`.
- Produces:
  - `<ExerciseThumbnail exercise size />`: RN `Image` from `getExerciseImage(exercise.imageKey)`. With no image it shows a placeholder: a `surfaceAlt` rounded square with a `MaterialCommunityIcons` glyph per equipment, clearly different from a photo.
  - `<ExerciseForm onSaved(exercise: Exercise) />`: name, muscle group chips (required, no All), equipment chips. Calls `createExercise` through `attemptMutation`.
  - `ExercisePickerModal` keeps its props. Inside, it switches between `list` and `create` views; when `ExerciseForm` saves, it calls `onPick(created.id)`.

- [ ] **Step 1: `ExerciseRow`:** 56 px rounded thumbnail on the left; name on one line with ellipsis; then `formatMuscleGroup(muscle) · equipment`.
- [ ] **Step 2: Picker:**
  - Header: search with no autofocus, a "New exercise" button and Close.
  - Below: a `MuscleGroupChips` row and an `EquipmentChips` row, both with All.
  - The list uses `filterExercises`. Its empty state says "No exercises match." and shows a "New exercise" button.
  - Search, filters and view reset when it closes.
- [ ] **Step 3: `app/exercise/new.tsx`** renders `ExerciseForm` with `onSaved={() => router.back()}`.
- [ ] **Step 4: Exercises tab.** Move "Create exercise" to a header-right button (`Stack.Screen`/tabs `headerRight`), add `MuscleGroupChips`, and pass `muscleGroup` to `listExercises`.
- [ ] **Step 5: Detail screen:** if `getExerciseImage(exercise.imageKey)` exists, show it full-width at about 200 px tall, `contain`, above the segmented control.
- [ ] **Step 6: Run `bun run test && bun run typecheck`** — Expected: PASS.
- [ ] **Step 7: Manual check on the dev variant** (the human runs `bun run start` with the `com.peter.workout.dev` dev build installed):
  - thumbnails render in airplane mode;
  - muscle plus equipment chips narrow the list, and tapping a selected chip clears it;
  - a no-match search shows "New exercise";
  - creating an exercise from the picker adds it to the routine immediately;
  - a custom exercise shows the placeholder.
- [ ] **Step 8: Commit** — `feat(mobile): show exercise thumbnails and filters in picker and library`

### Task 8: Upgrade verification on the real install

**Files:** none expected, other than fixes found during the run.

- [ ] **Step 1: Run `bun run test && bun run typecheck` from the repo root** — Expected: all workspaces PASS.
- [ ] **Step 2: Check the image budget with `du -cb apps/mobile/assets/exercises/*.webp | tail -1`** — Expected: ≤ 10485760.
- [ ] **Step 3: The human builds and installs the preview over the existing app.** From `apps/mobile`: `bunx eas-cli@latest build --profile preview --platform android`. Same package and signing key, so it upgrades in place.
- [ ] **Step 4: Acceptance in airplane mode:**
  - existing routines and history open;
  - legacy exercises now show images;
  - records and charts match what they showed before the upgrade;
  - picking an exercise by muscle plus equipment takes no more than two taps before scrolling.
- [ ] **Step 5: Commit any fixes** — `fix(mobile): …`
