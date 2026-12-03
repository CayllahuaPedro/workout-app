import { useEffect, useState, useSyncExternalStore } from 'react';
import { haptics } from '../../ui/haptics';
import { endedJustNow, remainingSeconds } from './rest-timer';
import { restTimerStore } from './rest-timer-store';

export function useRestTimer() {
  const timer = useSyncExternalStore(restTimerStore.subscribe, restTimerStore.get);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!timer) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timer]);

  const remaining = remainingSeconds(timer, now);

  useEffect(() => {
    if (timer && remaining === 0) {
      if (endedJustNow(timer, Date.now())) haptics.timerEnd();
      restTimerStore.finish();
    }
  }, [timer, remaining]);

  return { timer, remaining, start: restTimerStore.start, adjust: restTimerStore.adjust, skip: restTimerStore.skip };
}
