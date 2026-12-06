import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';
import ReorderableList, { reorderItems, useIsActive, useReorderableDrag, type ReorderableListReorderEvent } from 'react-native-reorderable-list';
import { scheduleOnRN } from 'react-native-worklets';
import { AppText } from './app-text';
import { haptics } from './haptics';
import { colors, radii, spacing } from './theme';
import { useT } from '../i18n/use-language';

export interface ReorderItem {
  id: string;
  name: string;
}

interface ReorderListProps {
  items: ReorderItem[];
  onReorder(orderedIds: string[]): void;
}

export function ReorderList({ items, onReorder }: ReorderListProps) {
  function reorder({ from, to }: ReorderableListReorderEvent) {
    onReorder(reorderItems(items, from, to).map((item) => item.id));
  }

  return (
    <ReorderableList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ReorderRow name={item.name} />}
      onReorder={reorder}
      onDragStart={() => {
        'worklet';
        scheduleOnRN(haptics.light);
      }}
      contentContainerStyle={styles.content}
    />
  );
}

function ReorderRow({ name }: { name: string }) {
  const t = useT();
  const drag = useReorderableDrag();
  const active = useIsActive();
  return (
    <Pressable onLongPress={drag} delayLongPress={150} style={[styles.row, active && styles.active]} accessibilityHint={t('workout.dragToReorder')}>
      <AppText variant="title" style={styles.name} numberOfLines={1}>
        {name}
      </AppText>
      <Ionicons name="reorder-two" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg },
  active: { backgroundColor: colors.surfaceAlt },
  name: { flex: 1, color: colors.accent },
});
