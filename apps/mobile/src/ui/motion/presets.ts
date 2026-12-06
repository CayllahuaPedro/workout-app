import { Easing, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import type { Entrance } from './entrance';

export const SPRING = { damping: 26, stiffness: 320 } as const;

const ENTER_MS = 180;

export function springIn(delayMs = 0) {
  return FadeInDown.duration(ENTER_MS).easing(Easing.out(Easing.cubic)).withInitialValues({ transform: [{ translateY: 8 }] }).delay(delayMs);
}

export const fadeOut = FadeOut.duration(120);

export const layoutSpring = LinearTransition.duration(180).easing(Easing.out(Easing.cubic));

export function presetFor(entrance: Entrance) {
  if (!entrance) return undefined;
  return springIn(entrance.kind === 'cascade' ? entrance.delayMs : 0);
}
