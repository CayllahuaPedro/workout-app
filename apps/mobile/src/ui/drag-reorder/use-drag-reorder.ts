import { useEffect, useMemo, useRef, useState } from 'react';
import type { View } from 'react-native';
import { Gesture, type PanGesture } from 'react-native-gesture-handler';
import {
  measure,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { haptics } from '../haptics';
import { initialListTop, MOVE_MS, moveItem, ROW_HEIGHT, targetIndex } from './drag-reorder';

const ACTIVATE_AFTER_MS = 250;
const IDLE = 0;
const DRAGGING = 1;
const SETTLING = 2;

export interface ReorderItem {
  id: string;
  name: string;
}

export interface ReorderSession {
  from: number;
  names: string[];
}

export interface ReorderOverlayProps {
  areaRef: AnimatedRef<View>;
  session: ReorderSession | null;
  progress: SharedValue<number>;
  fingerY: SharedValue<number>;
  listTop: SharedValue<number>;
  target: SharedValue<number>;
}

export function useDragReorder(items: ReorderItem[], onReorder: (orderedIds: string[]) => void) {
  const [session, setSession] = useState<ReorderSession | null>(null);
  const latest = useRef({ items, onReorder });
  const areaRef = useAnimatedRef<View>();
  const phase = useSharedValue(IDLE);
  const progress = useSharedValue(0);
  const areaY = useSharedValue(0);
  const fingerY = useSharedValue(0);
  const listTop = useSharedValue(0);
  const target = useSharedValue(0);
  const count = items.length;

  useEffect(() => {
    latest.current = { items, onReorder };
  });

  const gestures = useMemo(() => {
    function begin(from: number) {
      haptics.light();
      setSession({ from, names: latest.current.items.map((item) => item.name) });
    }

    function drop(from: number, to: number) {
      const { items: current, onReorder: reorder } = latest.current;
      if (from !== to) reorder(moveItem(current.map((item) => item.id), from, to));
    }

    function finish() {
      setSession(null);
    }

    return Array.from({ length: count }, (_, index): PanGesture =>
      Gesture.Pan()
        .activateAfterLongPress(ACTIVATE_AFTER_MS)
        .onStart((event) => {
          'worklet';
          const area = measure(areaRef);
          if (phase.value !== IDLE || !area) return;
          phase.value = DRAGGING;
          areaY.value = area.pageY;
          fingerY.value = event.absoluteY - area.pageY;
          listTop.value = initialListTop(fingerY.value, index, ROW_HEIGHT, count, area.height);
          target.value = index;
          progress.value = withTiming(1, { duration: MOVE_MS });
          scheduleOnRN(begin, index);
        })
        .onUpdate((event) => {
          'worklet';
          if (phase.value !== DRAGGING) return;
          fingerY.value = event.absoluteY - areaY.value;
          const next = targetIndex(fingerY.value, listTop.value, ROW_HEIGHT, count);
          if (next === target.value) return;
          target.value = next;
          scheduleOnRN(haptics.light);
        })
        .onFinalize((_event, success) => {
          'worklet';
          if (phase.value !== DRAGGING) return;
          phase.value = SETTLING;
          const to = success ? target.value : index;
          target.value = to;
          fingerY.value = withTiming(listTop.value + (to + 0.5) * ROW_HEIGHT, { duration: MOVE_MS });
          scheduleOnRN(drop, index, to);
          progress.value = withDelay(
            MOVE_MS,
            withTiming(0, { duration: MOVE_MS }, () => {
              phase.value = IDLE;
              scheduleOnRN(finish);
            }),
          );
        }),
    );
  }, [count, areaRef, phase, progress, areaY, fingerY, listTop, target]);

  const contentStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));

  return {
    gesture: (index: number) => gestures[index]!,
    dragging: session !== null,
    contentStyle,
    overlay: { areaRef, session, progress, fingerY, listTop, target } satisfies ReorderOverlayProps,
  };
}
