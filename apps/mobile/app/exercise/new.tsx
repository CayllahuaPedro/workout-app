import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ExerciseForm } from '../../src/features/exercises/components/exercise-form';
import { spacing } from '../../src/ui/theme';

export default function NewExerciseScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'New exercise' }} />
      <ExerciseForm onSaved={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
});
