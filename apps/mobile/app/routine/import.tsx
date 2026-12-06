import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { buildImportedRoutines, parseRoutineImport } from '../../src/features/routines/routine-import';
import { saveRoutine } from '../../src/features/routines/routine-repository';
import { useT } from '../../src/i18n/use-language';
import { Button } from '../../src/ui/button';
import { colors, radii, spacing } from '../../src/ui/theme';

export default function ImportRoutinesScreen() {
  const t = useT();
  const [text, setText] = useState('');
  const library = useQuery((ctx) => listExercises(ctx), []);
  const parsed = useMemo(() => parseRoutineImport(text), [text]);
  const built = useMemo(() => buildImportedRoutines(parsed.routines, library), [parsed, library]);
  const exerciseCount = built.routines.reduce((total, routine) => total + routine.exercises.length, 0);
  const ready = built.routines.length > 0 && built.routines.every((routine) => routine.exercises.length > 0);

  function importAll() {
    const saved = attemptMutation((ctx) => {
      for (const routine of built.routines) saveRoutine(ctx, routine);
      return true;
    });
    if (saved) router.back();
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: t('routines.importTitle') }} />
      <Text style={styles.hint}>{t('routines.importHint')}</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={t('routines.importPlaceholder')}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        textAlignVertical="top"
      />
      {text.trim() !== '' && (
        <View style={styles.report}>
          <Text style={styles.summary}>{t('routines.importSummary', { routines: built.routines.length, exercises: exerciseCount })}</Text>
          {built.missing.length > 0 && <Text style={styles.problem}>{t('routines.importMissing', { names: built.missing.join(', ') })}</Text>}
          {parsed.errors.length > 0 && <Text style={styles.problem}>{t('routines.importErrors', { lines: parsed.errors.join(', ') })}</Text>}
        </View>
      )}
      <Button label={t('routines.importAction')} onPress={importAll} disabled={!ready} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  hint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  input: {
    minHeight: 260,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: 14,
    fontFamily: 'monospace',
  },
  report: { gap: spacing.xs },
  summary: { color: colors.text, fontWeight: '600' },
  problem: { color: colors.warning },
});
