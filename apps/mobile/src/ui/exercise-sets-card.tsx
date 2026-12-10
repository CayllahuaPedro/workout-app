import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { AppText } from './app-text';
import { Card } from './card';
import { layoutSpring } from './motion/presets';
import { colors, radii, spacing } from './theme';
import { useT } from '../i18n/use-language';

interface ExerciseSetsCardProps {
  name: string;
  columns: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  onAddSet(): void;
  onRemove(): void;
  onOpen(): void;
  reorderGesture: PanGesture;
}

export function ExerciseSetsCard({ name, columns, children, footer, onAddSet, onRemove, onOpen, reorderGesture }: ExerciseSetsCardProps) {
  const t = useT();
  const openRef = useRef(onOpen);
  useEffect(() => {
    openRef.current = onOpen;
  });
  const openGesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        .requireExternalGestureToFail(reorderGesture)
        .onEnd((_event, success) => {
          if (success) openRef.current();
        }),
    [reorderGesture],
  );
  return (
    <Card style={styles.card}>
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
          <Pressable accessibilityLabel={t('workout.removeExercise', { name })} onPress={onRemove} hitSlop={8}>
            <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
      </GestureDetector>
      {columns}
      {children}
      <Animated.View layout={layoutSpring}>
        <Pressable onPress={onAddSet} style={styles.addSet} accessibilityRole="button">
          <Text style={styles.addSetText}>{t('workout.addSet')}</Text>
        </Pressable>
      </Animated.View>
      {footer}
    </Card>
  );
}

export const columnHeaderStyle = StyleSheet.create({
  text: { color: colors.textMuted, fontWeight: '600', fontSize: 11, textAlign: 'center' },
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
  title: { color: colors.accent },
  addSet: { paddingVertical: spacing.sm, alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: radii.md, marginTop: spacing.xs },
  addSetText: { color: colors.text, fontWeight: '600', fontSize: 14 },
});
