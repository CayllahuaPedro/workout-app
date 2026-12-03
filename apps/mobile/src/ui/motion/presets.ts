import { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import type { Entrance } from './entrance';

export const SPRING = { damping: 16, stiffness: 180 } as const;

export function springIn(delayMs = 0) {
  return FadeInDown.springify().damping(SPRING.damping).stiffness(SPRING.stiffness).delay(delayMs);
}

export const fadeOut = FadeOut.duration(150);

export const layoutSpring = LinearTransition.springify().damping(SPRING.damping).stiffness(SPRING.stiffness);

export function presetFor(entrance: Entrance) {
  if (!entrance) return undefined;
  return springIn(entrance.kind === 'cascade' ? entrance.delayMs : 0);
}
