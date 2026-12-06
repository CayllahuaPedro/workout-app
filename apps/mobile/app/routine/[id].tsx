import { router, Stack, useLocalSearchParams } from 'expo-router';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { RoutineEditor, type RoutineDraft } from '../../src/features/routines/components/routine-editor';
import { deleteRoutine, getRoutineDetail, saveRoutine } from '../../src/features/routines/routine-repository';
import { getDefaultRestSeconds } from '../../src/features/settings/settings-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { showDialog } from '../../src/ui/dialog/dialog-store';
import { useT } from '../../src/i18n/use-language';

export default function RoutineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const existing = useQuery((ctx) => (isNew ? undefined : getRoutineDetail(ctx, id)), [id, isNew]);
  const exercises = useQuery((ctx) => listExercises(ctx), []);
  const defaultRestSeconds = useQuery(getDefaultRestSeconds, []);
  const t = useT();

  function save(draft: RoutineDraft) {
    const savedId = attemptMutation((ctx) => saveRoutine(ctx, { id: isNew ? undefined : id, ...draft }));
    if (savedId) router.back();
  }

  function remove() {
    showDialog(t('routines.deleteRoutineTitle'), t('routines.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          router.back();
          attemptMutation((ctx) => deleteRoutine(ctx, id));
        },
      },
    ]);
  }

  if (!isNew && !existing) return <EmptyState message={t('routines.notFound')} />;

  return (
    <>
      <Stack.Screen options={{ title: isNew ? t('routines.newTitle') : t('routines.editTitle') }} />
      <RoutineEditor
        key={existing?.id ?? 'new'}
        initial={existing}
        exercises={exercises}
        defaultRestSeconds={defaultRestSeconds}
        onSave={save}
        onDelete={isNew ? undefined : remove}
      />
    </>
  );
}
