import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../../db/attempt-mutation';
import type { Equipment, MuscleGroup } from '../../../db/schema';
import { Button } from '../../../ui/button';
import { TextField } from '../../../ui/text-field';
import { colors, spacing } from '../../../ui/theme';
import { createExercise, type Exercise } from '../exercise-repository';
import { EquipmentChips } from './equipment-chips';
import { MuscleGroupChips } from './muscle-group-chips';

interface ExerciseFormProps {
  initialName?: string;
  onSaved(exercise: Exercise): void;
}

export function ExerciseForm({ initialName = '', onSaved }: ExerciseFormProps) {
  const [name, setName] = useState(initialName);
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | undefined>();
  const [equipment, setEquipment] = useState<Equipment>('barbell');

  function save() {
    if (!muscleGroup) return;
    const created = attemptMutation((ctx) => createExercise(ctx, { name, equipment, muscleGroup }));
    if (created) onSaved(created);
  }

  return (
    <View style={styles.container}>
      <TextField placeholder="Name" value={name} onChangeText={setName} autoFocus />
      <Text style={styles.label}>Muscle group</Text>
      <MuscleGroupChips value={muscleGroup} onChange={setMuscleGroup} allowAll={false} />
      <Text style={styles.label}>Equipment</Text>
      <EquipmentChips value={equipment} onChange={(value) => value && setEquipment(value)} allowAll={false} />
      <Button label="Save" onPress={save} disabled={!name.trim() || !muscleGroup} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  label: { color: colors.textMuted, fontSize: 13 },
});
