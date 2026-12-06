export const MOTION = { staggerMs: 20, maxCascadeItems: 10, cascadeWindowMs: 300 } as const;

export type Entrance = { kind: 'cascade'; delayMs: number } | { kind: 'spring' } | null;

interface EntranceInput {
  index: number;
  msSinceMount: number;
  animateNew: boolean;
}

export function entranceFor({ index, msSinceMount, animateNew }: EntranceInput): Entrance {
  if (msSinceMount < MOTION.cascadeWindowMs) {
    return index < MOTION.maxCascadeItems ? { kind: 'cascade', delayMs: index * MOTION.staggerMs } : null;
  }
  return animateNew ? { kind: 'spring' } : null;
}
