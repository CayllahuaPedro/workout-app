import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ExerciseForm } from '../../src/features/exercises/components/exercise-form';
import { emptyDraft } from '../../src/features/exercises/exercise-draft';
import { spacing } from '../../src/ui/theme';

export default function NewExerciseScreen() {
  const [draft, setDraft] = useState(emptyDraft);
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'New exercise' }} />
      <ExerciseForm draft={draft} onDraftChange={setDraft} onSaved={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
});
