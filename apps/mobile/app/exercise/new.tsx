import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import type { Equipment } from '../../src/db/schema';
import { EquipmentChips } from '../../src/features/exercises/components/equipment-chips';
import { createExercise } from '../../src/features/exercises/exercise-repository';
import { normalizeMuscleGroup } from '../../src/features/exercises/vocabulary';
import { Button } from '../../src/ui/button';
import { TextField } from '../../src/ui/text-field';
import { colors, spacing } from '../../src/ui/theme';

export default function NewExerciseScreen() {
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('barbell');

  function save() {
    const created = attemptMutation((ctx) => createExercise(ctx, { name, equipment, muscleGroup: normalizeMuscleGroup(muscleGroup) }));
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
