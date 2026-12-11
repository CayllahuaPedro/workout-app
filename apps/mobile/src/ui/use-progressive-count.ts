import { useEffect, useState } from 'react';

export function useProgressiveCount(total: number, initial: number): number {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setExpanded(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return expanded ? total : Math.min(total, initial);
}
