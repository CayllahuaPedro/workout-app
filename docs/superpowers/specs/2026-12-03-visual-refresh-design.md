# Visual Refresh ("Iron") with Motion — Design Spec

Date: 2026-12-03
Status: Draft for review
Builds on: `2026-10-14-workout-app-design.md`, `2026-12-03-exercise-catalog-design.md`

## 1. Intent

The MVP works on the owner's phone, but it looks like a generic dark template.
The owner wants it **polished, with its own identity, animated when screens
open and when new elements appear, and clearly designed for mobile** (used
in the gym, one-handed, between sets). Behavior and data stay as they are;
this is a visual and motion pass.

## 2. Goals, non-goals, anti-goals

Goals
- Apply the chosen **"Iron"** direction to every screen: near-black
  background, electric lime accent, heavy uppercase display type, high
  contrast readable at arm's length.
- **Springy motion** (owner's pick of three): lists enter in a short staggered
  cascade with a soft spring; checking a set makes the checkbox "pop"; new
  cards/rows (added set, added exercise, picked exercise) spring in; removed
  ones fade/collapse out.
- Haptic feedback on key actions (complete set, finish workout, rest timer
  end).
- Centralized design tokens and base components so later fine-tuning is done in
  one place (owner explicitly wants to iterate after this pass).
- Fix the deferred minor: Back / Android back from the in-picker "New
  exercise" form returns to the picker list instead of closing the picker and
  losing input.

Non-goals
- New features, data model or navigation changes.
- Light theme.
- Custom illustrations or a new app icon (can be a later pass).

Anti-goals
- Motion that slows down logging: no animation may delay input; set rows must
  stay tappable while animating; cascades finish in ≤ ~400 ms total.
- Re-animating whole lists on every data refresh (e.g. after ticking a set the
  list must not cascade again).
- Jank on long lists (exercise library has ~610 rows).
- Losing readability: body text and numbers (KG / REPS) must keep strong
  contrast; lime is for accents and primary actions, not body text.

## 3. Constraints

- Expo SDK 57, RN 0.86, expo-router, offline-first (fonts bundled, nothing
  downloaded at runtime).
- New native deps require a new APK (dev + preview builds); acceptable.
- Code style: hooks only in `.ts` files; no redundant comments; English UI copy.
- Existing tests (128 mobile, 30 domain) stay green; pure logic added stays
  TDD-covered.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Reanimated + expo-haptics + central tokens/primitives** | Two native deps → new APK; spring/stagger/layout animations nearly free and on the UI thread | **Chosen by the owner** |
| B. RN `Animated` only | No new deps; much more code per animation, cruder springs, JS-thread jank risk | Rejected |
| C. NativeWind / Moti on top | Adds a styling layer to a `StyleSheet` codebase; big churn for the same result | Rejected |

## 5. Design

### 5.1 Tokens (`src/ui/theme.ts`)

Visual direction from the approved mockup:
- Colors: `background #0a0a0a`, `surface #151515`, `surfaceAlt #1f1f1f`,
  `border #262626`, `text #f5f5f5`, `textMuted #8a8a8a`,
  `accent #d4ff3a` (primary actions, active chips, set numbers, checks),
  `onAccent #0a0a0a`, plus `success`, `danger`, `warning` retuned to sit with
  lime (builder's call).
- Radii: `sm 8`, `md 12`, `lg 16`, `pill 999`.
- Spacing: keep current scale.
- Typography: a bundled condensed display font for titles/labels (uppercase,
  heavy) and the system font for body/numbers. Builder's call on the font,
  must be open-licensed and bundled via `expo-font` (e.g. Barlow Condensed).
  Defined as named text variants: `display`, `title`, `label` (small caps
  tracking), `body`, `muted`, `number` (tabular numerals for KG/REPS/timer).
- Motion tokens: one shared spring config and stagger step (~40–60 ms, capped
  so a long list never takes more than ~400 ms to settle).

### 5.2 Base components (`src/ui/`)

- `AppText` with the variants above (replaces ad-hoc `fontSize/fontWeight`).
- `Card` (surface + border + radius), optional `pressable` with a subtle press
  scale.
- `Button` restyled: primary = lime fill with dark uppercase label; secondary
  = outlined; danger. Press scale + haptic on primary.
- Chips, segmented control, stepper, text field restyled to Iron.
- Motion helpers: entering/exiting presets (`springIn(index)`, `fadeOut`) and
  a checkbox pop. Only the first render of a list cascades; items added later
  spring in individually.

### 5.3 Screens

All tabs and stack screens (`(tabs)/index|history|exercises|settings`,
`routine/[id]`, `workout/[id]`, `workout/summary/[id]`, `exercise/[id]`,
`exercise/new`, picker modal) adopt tokens and primitives:
- Headers and tab bar restyled (dark, lime active tint, uppercase labels).
- Train tab: big uppercase routine titles with meta line
  (`5 exercises · 18 sets`), routine cards cascade in, prominent lime
  "START WORKOUT".
- Active workout: set rows per mockup (lime set number, muted PREVIOUS,
  bold KG/REPS, lime check square that pops + haptic); rest timer bar in lime
  with its progress animated; adding a set/exercise springs in.
- Summary: records/volume stats entrance with stagger; haptic on finish.
- Lists (history, exercises, picker): rows cascade on first open only.

### 5.4 Picker "New exercise" back behavior

Back and hardware back already return from the create view to the list, but
the form unmounts and loses what was typed. The picker keeps the form draft
(name, muscle group, equipment) until it closes or the exercise is saved, so
opening "New" again restores it.

### 5.5 Decisions settled after builder review (author's calls)

These override any looser wording above.

1. **Reference mockups:** `.superpowers/brainstorm/*/content/visual-direction.html`
   (option A "Iron") and `motion.html` (option 2 "springy"). Set row reads
   `SET | PREVIOUS | KG | REPS | ✓`, with a lime set number, muted PREVIOUS,
   bold KG/REPS and a lime 24–28 px check square. Anything not shown there
   follows the Iron tokens, as the builder decides.
2. **Build order:** tokens, primitives, screen restyle and the picker fix
   first. Reanimated and haptics come after, once a new dev build exists.
   Verify Reanimated's SDK 57 setup (babel/worklets plugin) then.
3. **"First render only":** per component mount. Tabs stay mounted, so
   returning to a tab never replays the cascade. Rows that appear after the
   initial data load spring in one by one and do not cascade.
4. **Long lists (exercise library, picker, history):** only the first ~10
   rows cascade; the rest render without an entering animation.
5. **Removals:** the data change commits immediately; the exit animation is
   purely visual. No new swipe or confirm flows.
6. **Rest timer:** the haptic fires only while the app is in the foreground;
   the existing notification covers the background. The progress bar
   animates smoothly on the UI thread.
7. **Haptics:** always on, no settings toggle (no new features).
8. **Fonts:** the display font is used for titles and labels only; numbers
   use the system font with tabular numerals. Bundle only the weights in use
   (one or two). Keep the splash screen until the fonts load.

## 6. Testing

- Unit (TDD) for any pure logic added: stagger delay calculation and cap,
  picker view back-navigation reducer/handler.
- Existing suite and typecheck stay green.
- Manual on device (dev build): every screen visually checked; animations do not
  replay on data refresh; logging a full workout feels at least as fast as
  before; ~610-row exercise list scrolls smoothly.

## 7. Left to the builder

- Exact display font (open license, bundled) and retuned status colors.
- Exact spring parameters and stagger step within the anti-goals.
- Which secondary elements get motion beyond those listed, as long as the
  anti-goals hold.
- Whether tab-bar icons change set (keep `@expo/vector-icons`).
