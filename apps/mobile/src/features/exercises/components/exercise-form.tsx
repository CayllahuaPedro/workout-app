import { StyleSheet, View } from 'react-native';
import { attemptMutation } from '../../../db/attempt-mutation';
import { AppText } from '../../../ui/app-text';
import { Button } from '../../../ui/button';
import { TextField } from '../../../ui/text-field';
import { spacing } from '../../../ui/theme';
import { canSaveDraft, type ExerciseDraft } from '../exercise-draft';
import { createExercise, type Exercise } from '../exercise-repository';
import { EquipmentSelect } from './equipment-select';
import { MuscleGroupSelect } from './muscle-group-select';

interface ExerciseFormProps {
  draft: ExerciseDraft;
  onDraftChange(draft: ExerciseDraft): void;
  onSaved(exercise: Exercise): void;
}

export function ExerciseForm({ draft, onDraftChange, onSaved }: ExerciseFormProps) {
  function save() {
    const { name, muscleGroup, equipment } = draft;
    if (!muscleGroup) return;
    const created = attemptMutation((ctx) => createExercise(ctx, { name, equipment, muscleGroup }));
    if (created) onSaved(created);
  }

  return (
    <View style={styles.container}>
      <TextField placeholder="Name" value={draft.name} onChangeText={(name) => onDraftChange({ ...draft, name })} autoFocus />
      <AppText variant="label">Muscle group</AppText>
      <MuscleGroupSelect value={draft.muscleGroup} onChange={(muscleGroup) => onDraftChange({ ...draft, muscleGroup })} allowAll={false} />
      <AppText variant="label">Equipment</AppText>
      <EquipmentSelect
        value={draft.equipment}
        onChange={(equipment) => equipment && onDraftChange({ ...draft, equipment })}
        allowAll={false}
      />
      <Button label="Save" onPress={save} disabled={!canSaveDraft(draft)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
});
