import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { ExercisePickerModal } from '../../src/features/exercises/components/exercise-picker-modal';
import { exerciseSearchNames } from '../../src/features/exercises/exercise-names';
import { createExercise, listExercises } from '../../src/features/exercises/exercise-repository';
import { ImportReviewList } from '../../src/features/routines/components/import-review-list';
import {
  buildImportedRoutines,
  importedExerciseNames,
  importKey,
  parseRoutineImport,
  suggestExerciseMatch,
} from '../../src/features/routines/routine-import';
import { saveRoutine } from '../../src/features/routines/routine-repository';
import { useExerciseName, useT } from '../../src/i18n/use-language';
import { Button } from '../../src/ui/button';
import { colors, radii, spacing } from '../../src/ui/theme';

type Choices = Record<string, string | null>;

export default function ImportRoutinesScreen() {
  const t = useT();
  const exerciseName = useExerciseName();
  const [text, setText] = useState('');
  const [choices, setChoices] = useState<Choices | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const library = useQuery((ctx) => listExercises(ctx), []);
  const parsed = useMemo(() => parseRoutineImport(text), [text]);
  const names = useMemo(() => importedExerciseNames(parsed.routines), [parsed]);
  const nameById = new Map(library.map((exercise) => [exercise.id, exerciseName(exercise.name)]));
  const exerciseCount = parsed.routines.reduce((total, routine) => total + routine.items.length, 0);
  const ready = parsed.routines.length > 0 && parsed.routines.every((routine) => routine.items.length > 0);

  function review() {
    const candidates = library.map((exercise) => ({
      id: exercise.id,
      names: exerciseSearchNames(exercise.name, { exerciseLanguage: 'en', bilingualSearch: true }),
    }));
    setChoices(Object.fromEntries(names.map((name) => [importKey(name), suggestExerciseMatch(name, candidates)])));
  }

  function choose(key: string, exerciseId: string | null) {
    setChoices((current) => (current ? { ...current, [key]: exerciseId } : current));
  }

  function importAll(confirmed: Choices) {
    const saved = attemptMutation((ctx) => {
      const exerciseIds = new Map<string, string>();
      for (const name of names) {
        const key = importKey(name);
        const exerciseId = confirmed[key] ?? createExercise(ctx, { name, equipment: 'other', muscleGroup: 'other' }).id;
        exerciseIds.set(key, exerciseId);
      }
      for (const routine of buildImportedRoutines(parsed.routines, exerciseIds)) saveRoutine(ctx, routine);
      return true;
    });
    if (saved) router.back();
  }

  if (choices) {
    const rows = names.map((name) => {
      const key = importKey(name);
      const exerciseId = choices[key];
      return { key, importedName: name, matchName: exerciseId ? (nameById.get(exerciseId) ?? null) : null };
    });
    const newCount = rows.filter((row) => row.matchName === null).length;
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Stack.Screen options={{ title: t('routines.importReviewTitle') }} />
        <Text style={styles.hint}>{t('routines.importReviewHint')}</Text>
        <ImportReviewList rows={rows} onChange={setPicking} onUnlink={(key) => choose(key, null)} />
        <Text style={styles.summary}>
          {t('routines.importSummary', { routines: parsed.routines.length, exercises: exerciseCount })}
          {newCount > 0 ? ` · ${t('routines.importNewCount', { count: newCount })}` : ''}
        </Text>
        <Button label={t('routines.importAction')} onPress={() => importAll(choices)} />
        <Button label={t('routines.importEditText')} variant="secondary" onPress={() => setChoices(null)} />
        <ExercisePickerModal
          visible={picking !== null}
          exercises={library}
          excludeIds={[]}
          onPick={(exerciseId) => {
            if (picking) choose(picking, exerciseId);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      </ScrollView>
    );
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
          <Text style={styles.summary}>{t('routines.importSummary', { routines: parsed.routines.length, exercises: exerciseCount })}</Text>
          {parsed.errors.length > 0 && <Text style={styles.problem}>{t('routines.importErrors', { lines: parsed.errors.join(', ') })}</Text>}
        </View>
      )}
      <Button label={t('routines.importReview')} onPress={review} disabled={!ready} />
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
