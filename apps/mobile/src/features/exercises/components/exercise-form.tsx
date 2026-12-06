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
import { useT } from '../../../i18n/use-language';

interface ExerciseFormProps {
  draft: ExerciseDraft;
  onDraftChange(draft: ExerciseDraft): void;
  onSaved(exercise: Exercise): void;
}

export function ExerciseForm({ draft, onDraftChange, onSaved }: ExerciseFormProps) {
  const t = useT();
  function save() {
    const { name, muscleGroup, equipment } = draft;
    if (!muscleGroup) return;
    const created = attemptMutation((ctx) => createExercise(ctx, { name, equipment, muscleGroup }));
    if (created) onSaved(created);
  }

  return (
    <View style={styles.container}>
      <TextField placeholder={t('exercises.name')} value={draft.name} onChangeText={(name) => onDraftChange({ ...draft, name })} autoFocus />
      <AppText variant="label">{t('exercises.muscleGroup')}</AppText>
      <MuscleGroupSelect value={draft.muscleGroup} onChange={(muscleGroup) => onDraftChange({ ...draft, muscleGroup })} allowAll={false} />
      <AppText variant="label">{t('exercises.equipment')}</AppText>
      <EquipmentSelect
        value={draft.equipment}
        onChange={(equipment) => equipment && onDraftChange({ ...draft, equipment })}
        allowAll={false}
      />
      <Button label={t('common.save')} onPress={save} disabled={!canSaveDraft(draft)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
});
