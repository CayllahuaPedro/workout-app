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
import { gesturesById, initialListTop, MOVE_MS, moveItem, ROW_HEIGHT, targetIndex } from './drag-reorder';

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
  const origin = useSharedValue(0);
  const order = useSharedValue<string[]>([]);
  const cache = useRef(new Map<string, PanGesture>());
  const idsKey = items.map((item) => item.id).join('|');

  useEffect(() => {
    latest.current = { items, onReorder };
  });

  useEffect(() => {
    order.value = idsKey ? idsKey.split('|') : [];
  }, [idsKey, order]);

  const createGesture = useMemo(() => {
    function begin(from: number) {
      haptics.dragStart();
      setSession({ from, names: latest.current.items.map((item) => item.name) });
    }

    function drop(from: number, to: number) {
      const { items: current, onReorder: reorder } = latest.current;
      if (from !== to) reorder(moveItem(current.map((item) => item.id), from, to));
    }

    function finish() {
      setSession(null);
    }

    return (id: string): PanGesture =>
      Gesture.Pan()
        .activateAfterLongPress(ACTIVATE_AFTER_MS)
        .onStart((event) => {
          'worklet';
          const area = measure(areaRef);
          const index = order.value.indexOf(id);
          if (phase.value !== IDLE || !area || index < 0) return;
          phase.value = DRAGGING;
          origin.value = index;
          areaY.value = area.pageY;
          fingerY.value = event.absoluteY - area.pageY;
          listTop.value = initialListTop(fingerY.value, index, ROW_HEIGHT, order.value.length, area.height);
          target.value = index;
          progress.value = withTiming(1, { duration: MOVE_MS });
          scheduleOnRN(begin, index);
        })
        .onUpdate((event) => {
          'worklet';
          if (phase.value !== DRAGGING) return;
          fingerY.value = event.absoluteY - areaY.value;
          const next = targetIndex(fingerY.value, listTop.value, ROW_HEIGHT, order.value.length);
          if (next === target.value) return;
          target.value = next;
          scheduleOnRN(haptics.tick);
        })
        .onFinalize((_event, success) => {
          'worklet';
          if (phase.value !== DRAGGING) return;
          phase.value = SETTLING;
          const from = origin.value;
          const to = success ? target.value : from;
          target.value = to;
          fingerY.value = withTiming(listTop.value + (to + 0.5) * ROW_HEIGHT, { duration: MOVE_MS });
          scheduleOnRN(drop, from, to);
          progress.value = withDelay(
            MOVE_MS,
            withTiming(0, { duration: MOVE_MS }, () => {
              phase.value = IDLE;
              scheduleOnRN(finish);
            }),
          );
        });
  }, [areaRef, order, phase, origin, progress, areaY, fingerY, listTop, target]);

  const gestures = gesturesById(cache.current, idsKey ? idsKey.split('|') : [], createGesture);
  const contentStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));

  return {
    gesture: (id: string) => gestures.get(id)!,
    dragging: session !== null,
    contentStyle,
    overlay: { areaRef, session, progress, fingerY, listTop, target } satisfies ReorderOverlayProps,
  };
}
