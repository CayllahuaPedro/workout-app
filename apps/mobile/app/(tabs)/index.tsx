import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { RoutineActionsSheet } from '../../src/features/routines/components/routine-actions-sheet';
import { RoutineCard } from '../../src/features/routines/components/routine-card';
import { deleteRoutine, listRoutines, renameRoutine, type RoutineSummary } from '../../src/features/routines/routine-repository';
import { ActiveWorkoutBanner } from '../../src/features/workouts/components/active-workout-banner';
import { getActiveWorkoutId, startWorkout } from '../../src/features/workouts/workout-repository';
import { AppText } from '../../src/ui/app-text';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { fadeOut, layoutSpring } from '../../src/ui/motion/presets';
import { useEntrance } from '../../src/ui/motion/use-entrance';
import { colors, spacing } from '../../src/ui/theme';
import { showDialog } from '../../src/ui/dialog/dialog-store';
import { useT } from '../../src/i18n/use-language';
import { Tappable } from '../../src/ui/tappable';

function pairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += 2) rows.push(items.slice(index, index + 2));
  return rows;
}

export default function TrainScreen() {
  const activeWorkoutId = useQuery(getActiveWorkoutId, []);
  const routines = useQuery(listRoutines, []);
  const entrance = useEntrance(true);
  const t = useT();
  const [menuRoutine, setMenuRoutine] = useState<RoutineSummary | undefined>();

  function closeMenu() {
    setMenuRoutine(undefined);
  }

  function editRoutine() {
    const routine = menuRoutine;
    closeMenu();
    if (routine) router.push(`/routine/${routine.id}`);
  }

  function rename(name: string): boolean {
    const routine = menuRoutine;
    if (!routine) return false;
    return attemptMutation((ctx) => {
      renameRoutine(ctx, routine.id, name);
      return true;
    }) ?? false;
  }

  function confirmDelete() {
    const routine = menuRoutine;
    closeMenu();
    if (!routine) return;
    showDialog(t('routines.deleteTitle', { name: routine.name }), t('routines.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => attemptMutation((ctx) => deleteRoutine(ctx, routine.id)) },
    ]);
  }

  function resume(id: string) {
    router.push(`/workout/${id}`);
  }

  function start(routineId?: string) {
    if (activeWorkoutId) {
      showDialog(t('train.inProgressTitle'), t('train.inProgressMessage'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('train.resume'), onPress: () => resume(activeWorkoutId) },
      ]);
      return;
    }
    const id = attemptMutation((ctx) => startWorkout(ctx, { routineId }));
    if (id) resume(id);
  }

  function confirmStart(routine: RoutineSummary) {
    if (activeWorkoutId) {
      start(routine.id);
      return;
    }
    showDialog(t('train.startTitle', { name: routine.name }), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('train.start'), onPress: () => start(routine.id) },
    ]);
  }

  function renderCard(routine: RoutineSummary) {
    return <RoutineCard routine={routine} onStart={() => confirmStart(routine)} onMenu={() => setMenuRoutine(routine)} />;
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title" style={styles.quickStart}>
          {t('train.quickStart')}
        </AppText>
        <Button label={t('train.startEmpty')} onPress={() => start()} />
        <View style={styles.routinesHeader}>
          <AppText variant="display">{t('train.routines')}</AppText>
          <View style={styles.headerActions}>
            <Tappable haptic="press"
              onPress={() => router.push('/routine/import')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('routines.importTitle')}
            >
              <Ionicons name="clipboard-outline" size={24} color={colors.text} />
            </Tappable>
            <Tappable haptic="press"
              onPress={() => router.push('/routine/new')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('train.newRoutine')}
            >
              <Ionicons name="add" size={30} color={colors.text} />
            </Tappable>
          </View>
        </View>
        {routines.length === 0 && <EmptyState message={t('train.noRoutines')} />}
        {pairs(routines).map((row, index) => (
          <Animated.View key={row[0]!.id} entering={entrance(index)} exiting={fadeOut} layout={layoutSpring} style={styles.row}>
            {renderCard(row[0]!)}
            {row[1] ? renderCard(row[1]) : <View style={styles.spacer} />}
          </Animated.View>
        ))}
      </ScrollView>
      {activeWorkoutId && <ActiveWorkoutBanner workoutId={activeWorkoutId} />}
      <RoutineActionsSheet routineName={menuRoutine?.name} onClose={closeMenu} onEdit={editRoutine} onRename={rename} onDelete={confirmDelete} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  quickStart: { fontSize: 22, lineHeight: 28 },
  routinesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  spacer: { flex: 1 },
});
