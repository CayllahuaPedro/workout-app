import { useCallback, useRef } from 'react';
import { entranceFor } from './entrance';
import { presetFor } from './presets';

export function useEntrance(animateNew: boolean) {
  const mountedAt = useRef(Date.now());
  return useCallback(
    (index: number) => presetFor(entranceFor({ index, msSinceMount: Date.now() - mountedAt.current, animateNew })),
    [animateNew],
  );
}
