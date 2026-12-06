import { StyleSheet } from 'react-native';
import { AppText } from '../../../ui/app-text';
import { Card } from '../../../ui/card';
import { formatDate, formatDuration } from '../../../ui/format';
import { spacing } from '../../../ui/theme';
import type { WorkoutListItem } from '../workout-repository';
import { useExerciseName, useLanguageSettings, useT } from '../../../i18n/use-language';

interface WorkoutHistoryCardProps {
  workout: WorkoutListItem;
  onPress(): void;
}

export function WorkoutHistoryCard({ workout, onPress }: WorkoutHistoryCardProps) {
  const t = useT();
  const exerciseName = useExerciseName();
  const { appLanguage } = useLanguageSettings();
  return (
    <Card onPress={onPress} style={styles.card}>
      <AppText variant="label">
        {formatDate(workout.startedAt, appLanguage)} · {formatDuration(workout.finishedAt - workout.startedAt)}
      </AppText>
      <AppText variant="title" numberOfLines={1}>
        {workout.name}
      </AppText>
      <AppText variant="muted" numberOfLines={2}>
        {workout.exerciseNames.map(exerciseName).join(' · ') || t('history.noExercises')}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.xs },
});
