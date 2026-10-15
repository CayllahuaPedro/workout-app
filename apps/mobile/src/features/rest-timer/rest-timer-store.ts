import { appContext } from '../../db/client';
import { adjustRestTimer, startRestTimer, type RestTimer } from './rest-timer';
import { cancelRestEnd, scheduleRestEnd } from './rest-timer-notifications';
import { loadRestTimer, saveRestTimer } from './rest-timer-storage';

let current: RestTimer | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function set(next: RestTimer | null): void {
  current = next;
  saveRestTimer(appContext, next);
  emit();
}

export const restTimerStore = {
  get: (): RestTimer | null => current,
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  hydrate(): void {
    current = loadRestTimer(appContext, Date.now());
    emit();
  },
  async start(durationSeconds: number): Promise<void> {
    const timer = startRestTimer(durationSeconds, Date.now());
    set(timer);
    await scheduleRestEnd(timer.endsAt);
  },
  async adjust(deltaSeconds: number): Promise<void> {
    if (!current) return;
    const next = adjustRestTimer(current, deltaSeconds, Date.now());
    set(next);
    if (next) await scheduleRestEnd(next.endsAt);
    else await cancelRestEnd();
  },
  async skip(): Promise<void> {
    set(null);
    await cancelRestEnd();
  },
  finish(): void {
    set(null);
  },
};
