import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { colors, spacing } from '../theme';
import { MOVE_MS, ROW_HEIGHT, rowOffset } from './drag-reorder';
import type { ReorderOverlayProps } from './use-drag-reorder';

export function ReorderOverlay({ areaRef, session, progress, fingerY, listTop, target }: ReorderOverlayProps) {
  const fade = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    <Animated.View ref={areaRef} style={[styles.area, fade]}>
      {session?.names.map((name, index) =>
        index === session.from ? null : (
          <RestingRow key={index} name={name} index={index} from={session.from} listTop={listTop} target={target} />
        ),
      )}
      {session && <DraggedRow name={session.names[session.from] ?? ''} fingerY={fingerY} />}
    </Animated.View>
  );
}

interface RestingRowProps {
  name: string;
  index: number;
  from: number;
  listTop: SharedValue<number>;
  target: SharedValue<number>;
}

function RestingRow({ name, index, from, listTop, target }: RestingRowProps) {
  const offset = useSharedValue(0);
  useAnimatedReaction(
    () => target.value,
    (to) => {
      offset.value = withTiming(rowOffset(index, from, to, ROW_HEIGHT), { duration: MOVE_MS });
    },
  );
  const position = useAnimatedStyle(() => ({ transform: [{ translateY: listTop.value + index * ROW_HEIGHT + offset.value }] }));
  return (
    <Animated.View style={[styles.row, position]}>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
    </Animated.View>
  );
}

function DraggedRow({ name, fingerY }: { name: string; fingerY: SharedValue<number> }) {
  const position = useAnimatedStyle(() => ({ transform: [{ translateY: fingerY.value - ROW_HEIGHT / 2 }, { scale: 1.03 }] }));
  return (
    <Animated.View style={[styles.row, styles.dragged, position]}>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  area: { ...StyleSheet.absoluteFill, backgroundColor: colors.background, pointerEvents: 'none' },
  row: { position: 'absolute', top: 0, left: 0, right: 0, height: ROW_HEIGHT, justifyContent: 'center', paddingHorizontal: spacing.lg },
  dragged: {
    backgroundColor: colors.surfaceAlt,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  name: { color: colors.accent, fontSize: 17, fontWeight: '600' },
});
