# Visual Refresh ("Iron") with Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle every screen to the approved "Iron" direction, add springy entrance/feedback motion with haptics, and keep the in-picker exercise draft when going Back.

**Architecture:** Central tokens in `src/ui/theme.ts` + text/card primitives in `src/ui/`; screens consume only tokens and primitives. Motion lives in `src/ui/motion/` as pure decision logic (tested) plus thin Reanimated presets/hooks. All native deps are installed in Task 1 so only one new dev build is needed.

**Tech Stack:** Expo SDK 57, RN 0.86, expo-router, react-native-reanimated (+ react-native-worklets), expo-haptics, expo-font with `@expo-google-fonts/barlow-condensed`, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-03-visual-refresh-design.md` (reference mockups in `.superpowers/brainstorm/*/content/visual-direction.html` option A and `motion.html` option 2).

## Global Constraints

- Colors: `background #0a0a0a`, `surface #151515`, `surfaceAlt #1f1f1f`, `border #262626`, `text #f5f5f5`, `textMuted #8a8a8a`, `accent #d4ff3a`, `onAccent #0a0a0a`; `success`/`danger`/`warning` retuned (builder's call).
- Radii `sm 8`, `md 12`, `lg 16`, `pill 999`; spacing scale unchanged.
- Display font (Barlow Condensed, bundled, ≤ 2 weights) only for titles/labels, uppercase; numbers use system font with `fontVariant: ['tabular-nums']`.
- Lime never used for body text.
- Cascade: only first ~10 rows, whole cascade settles ≤ ~400 ms; never replays on re-render or tab refocus; per component mount.
- Removals commit data immediately; exit animation is visual only.
- Haptics always on; rest-timer haptic only when `AppState` is `active`.
- Hooks only in `.ts` files; no redundant comments; English UI copy; offline only.
- 128 mobile + 30 domain tests and `bun run typecheck` stay green.

## Review Focus

- Ticking a set must not re-cascade the exercise list (re-render ≠ remount).
- Scrolling the ~610-row exercise list must not animate rows mounting from virtualization.
- Set inputs stay tappable/typeable while a row is animating in.
- Back from the picker's create view, then "New" again, restores name/muscle/equipment typed before; closing or saving clears it.
- App still starts offline when fonts are loading (no network, no infinite spinner).

---

### Task 1: Dependencies, tokens and font loading

**Files:**
- Modify: `apps/mobile/package.json` (via `bunx expo install`), `apps/mobile/babel.config.js` (only if needed), `apps/mobile/src/ui/theme.ts`, `apps/mobile/app/_layout.tsx`
- Modify: every `colors.primary` usage → `colors.accent` (8 sites; `rg -n "colors.primary" app src`)

**Interfaces:**
- Produces: `colors` (keys above, `primary` removed), `radii`, `spacing`, `fonts = { display: 'BarlowCondensed_800ExtraBold', displaySemi: 'BarlowCondensed_600SemiBold' }`.

- [ ] **Step 1:** From `apps/mobile`: `bunx expo install react-native-reanimated react-native-worklets expo-haptics expo-font @expo-google-fonts/barlow-condensed`. Expected: deps added at SDK-57-compatible versions.
- [ ] **Step 2:** Check whether `babel-preset-expo` (SDK 57) already injects the worklets plugin (`rg -n "worklets" node_modules/babel-preset-expo/build`). Only if it does not, add `'react-native-worklets/plugin'` last in `babel.config.js` plugins.
- [ ] **Step 3:** Rewrite `theme.ts` with the Global Constraints tokens; replace `colors.primary` with `colors.accent` at all sites. Text on accent fills uses `colors.onAccent`.
- [ ] **Step 4:** In `app/_layout.tsx` load fonts with `useFonts` from `@expo-google-fonts/barlow-condensed`; `ready` additionally requires fonts loaded **or** a font error (fall back to system font, never block). Spinner uses `colors.accent`.
- [ ] **Step 5:** Run `bun run typecheck && bun run test` from repo root. Expected: clean, 128 + 30 pass.
- [ ] **Step 6:** Commit `feat(mobile): add iron tokens, fonts and motion deps`.

### Task 2: Primitives

**Files:**
- Create: `apps/mobile/src/ui/app-text.tsx`, `apps/mobile/src/ui/card.tsx`
- Modify: `apps/mobile/src/ui/button.tsx`, `filter-chips.tsx`, `segmented-control.tsx`, `stepper.tsx`, `text-field.tsx`, `empty-state.tsx`

**Interfaces:**
- Produces: `AppText({ variant?: 'display' | 'title' | 'label' | 'body' | 'muted' | 'number', style?, ...TextProps })` — display/title/label use display font + uppercase (label: small with letter-spacing ~1.5, muted color), number uses tabular nums, bold.
- Produces: `Card({ children, style?, onPress? })` — surface, 1px border, `radii.lg`, padding `spacing.md`; pressable when `onPress` given.
- `Button` keeps its props; primary = accent fill + `onAccent` uppercase display label, secondary = transparent with border, danger = danger fill. Chips: unselected surfaceAlt/border, selected accent fill with `onAccent` text, `radii.pill`.

- [ ] **Step 1:** Implement the two new primitives and restyle the six existing ones to the interfaces above.
- [ ] **Step 2:** `bun run typecheck && bun run test`. Expected: clean.
- [ ] **Step 3:** Commit `feat(mobile): restyle ui primitives to iron`.

### Task 3: Keep the picker's new-exercise draft across Back

Spec 5.4 ruling: today Back already returns to the list, but the form unmounts and loses what was typed. The fix keeps a draft in the picker.

**Files:**
- Create: `apps/mobile/src/features/exercises/exercise-draft.ts`, `exercise-draft.test.ts`
- Modify: `apps/mobile/src/features/exercises/components/exercise-form.tsx`, `exercise-picker-modal.tsx`, `apps/mobile/app/exercise/new.tsx`

**Interfaces:**
- Produces: `interface ExerciseDraft { name: string; muscleGroup: MuscleGroup | undefined; equipment: Equipment }`, `emptyDraft(name = ''): ExerciseDraft` (equipment `'barbell'`), `resumeDraft(current: ExerciseDraft | undefined, search: string): ExerciseDraft` (returns `current` when defined, else `emptyDraft(search.trim())`), `canSaveDraft(draft): boolean` (trimmed name non-empty and muscle group set).
- `ExerciseForm({ draft, onDraftChange, onSaved })` becomes controlled; `exercise/new.tsx` holds its own `useState(emptyDraft())`.

- [ ] **Step 1: failing tests** in `exercise-draft.test.ts`:
  - `emptyDraft('Row')` → `{ name: 'Row', muscleGroup: undefined, equipment: 'barbell' }`
  - `resumeDraft(undefined, '  curl ')` → `emptyDraft('curl')`
  - `resumeDraft(existing, 'other')` returns `existing` (same object)
  - `canSaveDraft` false for `'  '` name, false without muscle group, true for `{ name: 'Row', muscleGroup: 'back' }`
- [ ] **Step 2:** `bun run --cwd apps/mobile test exercise-draft`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `exercise-draft.ts`; make `ExerciseForm` controlled; picker keeps `draft: ExerciseDraft | undefined`, sets `resumeDraft(draft, search)` when opening create, keeps it on Back/hardware back, clears it in `reset()`.
- [ ] **Step 4:** Run the test file (PASS), then `bun run typecheck && bun run test`.
- [ ] **Step 5:** Commit `fix(mobile): keep new-exercise draft when backing out of picker form`.

### Task 4: Navigation chrome and Train flow

**Files:** `app/_layout.tsx` (stack header), `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/routine/[id].tsx`, `src/features/routines/components/routine-card.tsx`, `routine-editor.tsx`

- [ ] **Step 1:** Headers: background `colors.background`, no shadow/border, title in display font uppercase. Tab bar: background `colors.background`, top border `colors.border`, active tint `colors.accent`, labels uppercase small display font.
- [ ] **Step 2:** Train tab and routine card per mockup: weekday `label` in accent, routine name `display`, meta line `N exercises · M sets` muted, exercise rows with thumbnails inside a `Card`, primary "Start workout" button full width. Use `AppText`/`Card` throughout; remove ad-hoc `fontSize/fontWeight`.
- [ ] **Step 3:** `bun run typecheck && bun run test`; commit `feat(mobile): iron navigation and train screens`.

### Task 5: Live workout and summary

**Files:** `app/workout/[id].tsx`, `app/workout/summary/[id].tsx`, `src/features/workouts/components/*` (workout-editor, workout-exercise-card, set-row-view, rest-timer-bar, elapsed-time, workout-history-card)

- [ ] **Step 1:** Set row per mockup: set number `number` variant in accent (special types keep `warning`), PREVIOUS muted, KG/REPS inputs bold tabular on `surfaceAlt` `radii.sm`, check square 28 px `radii.sm` (`surfaceAlt` → accent fill with `onAccent` check when done); done row tint `rgba(212,255,58,0.08)`.
- [ ] **Step 2:** Exercise cards as `Card`; rest timer bar track `surfaceAlt`, fill accent, time in `number`; summary stats as cards with `label` + `number`.
- [ ] **Step 3:** `bun run typecheck && bun run test`; commit `feat(mobile): iron live workout and summary`.

### Task 6: Exercises, history, settings, detail

**Files:** `app/(tabs)/exercises.tsx`, `history.tsx`, `settings.tsx`, `app/exercise/[id].tsx`, `app/exercise/new.tsx`, `src/features/exercises/components/*` (row, thumbnail, picker modal, records view, charts, progression-chart, session list)

- [ ] **Step 1:** Exercise row: thumbnail `radii.md`, name bold, meta as uppercase `label` (`CHEST · BARBELL`). Charts: line/points accent, grid `border`, labels muted. Settings rows as `Card`s. Detail image background stays white for photo legibility, `radii.lg`.
- [ ] **Step 2:** `rg -n "fontSize|fontWeight|#[0-9a-fA-F]{3,6}" app src --glob '*.tsx'` — only remaining hits are inside `src/ui/` primitives/theme or justified (detail image white). 
- [ ] **Step 3:** `bun run typecheck && bun run test`; commit `feat(mobile): iron exercises, history and settings`.

### Task 7: Motion and haptics

**Files:**
- Create: `apps/mobile/src/ui/motion/entrance.ts`, `entrance.test.ts`, `presets.ts`, `use-entrance.ts`, `apps/mobile/src/ui/haptics.ts`, `apps/mobile/src/ui/pressable-scale.tsx`, `apps/mobile/src/ui/check-pop.tsx`
- Modify: list screens and components from Tasks 4–6, `button.tsx`, `card.tsx`, `set-row-view.tsx`, `rest-timer-bar.tsx`, rest timer end handler, workout finish handler

**Interfaces:**
- Produces (pure, tested): `MOTION = { staggerMs: 40, maxCascadeItems: 10, cascadeWindowMs: 450 }`; `type Entrance = { kind: 'cascade'; delayMs: number } | { kind: 'spring' } | null`; `entranceFor({ index, msSinceMount, animateNew }: { index: number; msSinceMount: number; animateNew: boolean }): Entrance` — within `cascadeWindowMs`: `cascade` with `delayMs = index * staggerMs` for `index < maxCascadeItems`, else `null`; after the window: `{ kind: 'spring' }` if `animateNew` else `null`.
- Produces: `useEntrance(animateNew: boolean): (index: number) => EntryAnimation | undefined` in `use-entrance.ts` (mount time in a ref; maps `Entrance` to presets); `presets.ts` exports `springIn(delayMs)` (FadeInDown.springify with shared damping/stiffness), `fadeOut`, `layoutSpring`.
- Produces: `haptics = { success(), light(), timerEnd() }` (timerEnd no-ops unless `AppState.currentState === 'active'`).

- [ ] **Step 1: failing tests** in `entrance.test.ts`:
  - index 0 at 0 ms → `{ kind: 'cascade', delayMs: 0 }`; index 3 → `delayMs: 120`
  - index 10 at 0 ms → `null`; last cascade delay (index 9) `360` ≤ 400
  - index 2 at 1000 ms with `animateNew: true` → `{ kind: 'spring' }`; with `false` → `null`
- [ ] **Step 2:** `bun run --cwd apps/mobile test entrance`. Expected: FAIL.
- [ ] **Step 3:** Implement `entrance.ts`; then presets, hook, haptics, `PressableScale` (scale 0.97 on press, used by `Button` and pressable `Card`), `CheckPop` (spring scale 0→1 when done flips true; haptic `success`).
- [ ] **Step 4:** Wire: long lists (exercises tab, picker, history) `useEntrance(false)`; routines, workout exercise cards and set rows `useEntrance(true)` with `exiting={fadeOut}` and `layout={layoutSpring}`; rest timer fill animated with `withTiming` on UI thread; `haptics.timerEnd()` at rest end, `haptics.success()` on finish workout.
- [ ] **Step 5:** Run tests (PASS), `bun run typecheck && bun run test`.
- [ ] **Step 6:** Commit `feat(mobile): springy entrances, check pop and haptics`.

### Task 8: Device verification (human)

- [ ] **Step 1:** From `apps/mobile`: `bunx eas-cli@latest build --profile development --platform android`, install "Workout Dev", run `bun run start`.
- [ ] **Step 2:** Owner checks every screen against the Review Focus list and reports tweaks; iterate on tokens/presets only.
- [ ] **Step 3:** When approved: preview build over the production app, then finish the branch.
