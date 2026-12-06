import { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { textStyles } from '../../../ui/app-text';
import { Button } from '../../../ui/button';
import { columnHeaderStyle, ExerciseSetsCard } from '../../../ui/exercise-sets-card';
import { formatClock } from '../../../ui/format';
import { haptics } from '../../../ui/haptics';
import { KeypadScrollView } from '../../../ui/keypad/keypad-scroll-view';
import { ReorderList } from '../../../ui/reorder-list';
import { Stepper } from '../../../ui/stepper';
import { colors, spacing } from '../../../ui/theme';
import { ExercisePickerModal } from '../../exercises/components/exercise-picker-modal';
import type { Exercise } from '../../exercises/exercise-repository';
import { MAX_REST_SECONDS, MIN_REST_SECONDS } from '../../settings/settings-repository';
import { columnStyles } from '../../workouts/components/set-row-view';
import type { RoutineDetail, RoutineExerciseInput, RoutineSetInput } from '../routine-repository';
import { appendTemplateSet } from '../template-sets';
import { TemplateSetRow } from './template-set-row';

export interface RoutineDraft {
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

interface EditorItem extends RoutineExerciseInput {
  setKeys: number[];
}

interface RoutineEditorProps {
  initial?: RoutineDetail;
  exercises: Exercise[];
  defaultRestSeconds: number;
  onSave(draft: RoutineDraft): void;
  onDelete?: () => void;
}

export function RoutineEditor({ initial, exercises, defaultRestSeconds, onSave, onDelete }: RoutineEditorProps) {
  const nextKey = useRef(0);
  const keys = (count: number) => Array.from({ length: count }, () => nextKey.current++);
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<EditorItem[]>(
    () =>
      initial?.exercises.map(({ exerciseId, restSeconds, sets }) => ({ exerciseId, restSeconds, sets, setKeys: keys(sets.length) })) ?? [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reordering, setReordering] = useState(false);
  const insets = useSafeAreaInsets();
  const namesById = new Map(exercises.map((exercise) => [exercise.id, exercise.name]));

  function update(index: number, change: (item: EditorItem) => EditorItem) {
    setItems((current) => current.map((item, i) => (i === index ? change(item) : item)));
  }

  function updateSet(index: number, setIndex: number, set: RoutineSetInput) {
    update(index, (item) => ({ ...item, sets: item.sets.map((current, i) => (i === setIndex ? set : current)) }));
  }

  function addSet(index: number) {
    update(index, (item) => ({ ...item, sets: appendTemplateSet(item.sets), setKeys: [...item.setKeys, ...keys(1)] }));
  }

  function removeSet(index: number, setIndex: number) {
    update(index, (item) => ({
      ...item,
      sets: item.sets.filter((_, i) => i !== setIndex),
      setKeys: item.setKeys.filter((_, i) => i !== setIndex),
    }));
  }

  function startReorder() {
    haptics.light();
    setReordering(true);
  }

  function reorder(orderedIds: string[]) {
    setItems((current) => orderedIds.map((id) => current.find((item) => item.exerciseId === id)!));
  }

  function save() {
    onSave({
      name,
      notes: initial?.notes ?? null,
      exercises: items.map(({ exerciseId, restSeconds, sets }) => ({ exerciseId, restSeconds, sets })),
    });
  }

  const header = reordering ? (
    <Button label="Done" variant="secondary" onPress={() => setReordering(false)} />
  ) : (
    <Button label="Save" variant="secondary" onPress={save} />
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerTitleAlign: 'center', headerRight: () => header }} />
      {reordering ? (
        <ReorderList
          items={items.map((item) => ({ id: item.exerciseId, name: namesById.get(item.exerciseId) ?? 'Unknown exercise' }))}
          onReorder={reorder}
        />
      ) : (
        <KeypadScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]} keyboardShouldPersistTaps="handled">
          <TextInput
            style={[textStyles.display, styles.name]}
            placeholder="Routine name"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            accessibilityLabel="Routine name"
          />
          {items.map((item, index) => (
            <ExerciseSetsCard
              key={item.exerciseId}
              name={namesById.get(item.exerciseId) ?? 'Unknown exercise'}
              onAddSet={() => addSet(index)}
              onRemove={() => setItems((current) => current.filter((_, i) => i !== index))}
              onStartReorder={startReorder}
              columns={
                <View style={columnStyles.row}>
                  <Text style={[columnStyles.set, columnHeaderStyle]}>SET</Text>
                  <Text style={[columnStyles.input, columnHeaderStyle]}>KG</Text>
                  <Text style={[columnStyles.input, columnHeaderStyle]}>REPS</Text>
                  <View style={columnStyles.check} />
                </View>
              }
              footer={
                <View style={styles.rest}>
                  <Stepper
                    label="Rest timer"
                    value={item.restSeconds ?? defaultRestSeconds}
                    step={15}
                    min={MIN_REST_SECONDS}
                    max={MAX_REST_SECONDS}
                    format={formatClock}
                    onChange={(restSeconds) => update(index, (current) => ({ ...current, restSeconds }))}
                  />
                </View>
              }
            >
              {item.sets.map((set, setIndex) => (
                <TemplateSetRow
                  key={item.setKeys[setIndex]}
                  fieldKey={`routine-set-${item.setKeys[setIndex]}`}
                  order={[index, setIndex]}
                  label={String(setIndex + 1)}
                  set={set}
                  canRemove={item.sets.length > 1}
                  onChange={(next) => updateSet(index, setIndex, next)}
                  onRemove={() => removeSet(index, setIndex)}
                />
              ))}
            </ExerciseSetsCard>
          ))}
          <View style={styles.actions}>
            <Button label="Add exercise" variant="secondary" onPress={() => setPickerOpen(true)} />
            {onDelete && <Button label="Delete routine" variant="danger" onPress={onDelete} />}
          </View>
        </KeypadScrollView>
      )}
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={items.map((item) => item.exerciseId)}
        onPick={(exerciseId) => {
          setItems((current) => [...current, { exerciseId, restSeconds: null, sets: [{ weightKg: null, reps: null }], setKeys: keys(1) }]);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  name: { paddingHorizontal: spacing.xs, paddingVertical: spacing.xs },
  rest: { marginTop: spacing.sm, paddingHorizontal: spacing.xs },
  actions: { gap: spacing.xs },
});
