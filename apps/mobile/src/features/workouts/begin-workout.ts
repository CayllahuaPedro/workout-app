import { attemptMutation } from '../../db/attempt-mutation';
import type { StringKey } from '../../i18n/strings';
import type { TranslateParams } from '../../i18n/translate';
import { showDialog } from '../../ui/dialog/dialog-store';
import { getActiveWorkoutId, startWorkout } from './workout-repository';

type Translate = (key: StringKey, params?: TranslateParams) => string;

export function beginWorkout(t: Translate, routineId: string | undefined, open: (workoutId: string) => void) {
  const activeId = attemptMutation(getActiveWorkoutId);
  if (activeId) {
    showDialog(t('train.inProgressTitle'), t('train.inProgressMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('train.resume'), onPress: () => open(activeId) },
    ]);
    return;
  }
  const id = attemptMutation((ctx) => startWorkout(ctx, { routineId }));
  if (id) open(id);
}
