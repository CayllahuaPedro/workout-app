import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ExerciseForm } from '../../src/features/exercises/components/exercise-form';
import { emptyDraft } from '../../src/features/exercises/exercise-draft';
import { spacing } from '../../src/ui/theme';
import { useT } from '../../src/i18n/use-language';

export default function NewExerciseScreen() {
  const [draft, setDraft] = useState(emptyDraft);
  const t = useT();
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: t('exercises.newTitle') }} />
      <ExerciseForm draft={draft} onDraftChange={setDraft} onSaved={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
});
