import { router, Stack, useLocalSearchParams } from 'expo-router';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { RoutineEditor, type RoutineDraft } from '../../src/features/routines/components/routine-editor';
import { deleteRoutine, getRoutineDetail, saveRoutine } from '../../src/features/routines/routine-repository';
import { getDefaultRestSeconds } from '../../src/features/settings/settings-repository';
import { EmptyState } from '../../src/ui/empty-state';
import { showDialog } from '../../src/ui/dialog/dialog-store';

export default function RoutineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const existing = useQuery((ctx) => (isNew ? undefined : getRoutineDetail(ctx, id)), [id, isNew]);
  const exercises = useQuery((ctx) => listExercises(ctx), []);
  const defaultRestSeconds = useQuery(getDefaultRestSeconds, []);

  function save(draft: RoutineDraft) {
    const savedId = attemptMutation((ctx) => saveRoutine(ctx, { id: isNew ? undefined : id, ...draft }));
    if (savedId) router.back();
  }

  function remove() {
    showDialog('Delete routine?', 'Past workouts are kept.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          router.back();
          attemptMutation((ctx) => deleteRoutine(ctx, id));
        },
      },
    ]);
  }

  if (!isNew && !existing) return <EmptyState message="Routine not found." />;

  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'New routine' : 'Edit routine' }} />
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
