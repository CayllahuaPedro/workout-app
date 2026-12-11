import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { AppText } from './app-text';
import { layoutSpring } from './motion/presets';
import { colors, spacing } from './theme';
import { useT } from '../i18n/use-language';
import { Tappable } from './tappable';

interface ExerciseSetsCardProps {
  name: string;
  columns: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  addSetLabel?: string;
  onAddSet(): void;
  onRemove(): void;
  onOpen(): void;
  reorderGesture: PanGesture;
}

export function ExerciseSetsCard({ name, columns, children, footer, addSetLabel, onAddSet, onRemove, onOpen, reorderGesture }: ExerciseSetsCardProps) {
  const t = useT();
  const openGesture = Gesture.Tap()
    .runOnJS(true)
    .requireExternalGestureToFail(reorderGesture)
    .onEnd((_event, success) => {
      if (success) onOpen();
    });
  return (
    <View style={styles.card}>
      <GestureDetector gesture={reorderGesture}>
        <View style={styles.header}>
          <GestureDetector gesture={openGesture}>
            <View
              style={styles.titleButton}
              accessible
              accessibilityRole="button"
              accessibilityHint={t('workout.holdToReorder')}
              onAccessibilityTap={onOpen}
            >
              <AppText variant="title" style={styles.title} numberOfLines={1}>
                {name}
              </AppText>
            </View>
          </GestureDetector>
          <Tappable haptic="press" accessibilityLabel={t('workout.removeExercise', { name })} onPress={onRemove} hitSlop={8}>
            <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
          </Tappable>
        </View>
      </GestureDetector>
      {columns}
      {children}
      <Animated.View layout={layoutSpring}>
        <Tappable haptic="press" onPress={onAddSet} style={styles.addSet} accessibilityRole="button">
          <Text style={styles.addSetText}>{addSetLabel ?? t('workout.addSet')}</Text>
        </Tappable>
      </Animated.View>
      {footer}
    </View>
  );
}

export const columnHeaderStyle = StyleSheet.create({
  text: { color: colors.text, fontWeight: '700', fontSize: 12, letterSpacing: 1.5, textAlign: 'center', textTransform: 'uppercase' },
}).text;

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    marginTop: -spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  titleButton: { flex: 1, marginRight: spacing.sm },
  title: { color: colors.accent, fontSize: 20, fontWeight: '500' },
  addSet: { paddingVertical: spacing.md, alignItems: 'center' },
  addSetText: { color: colors.accent, fontWeight: '700', fontSize: 15, letterSpacing: 1.5, textTransform: 'uppercase' },
});
