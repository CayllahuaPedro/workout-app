import type { RepoContext } from '../../db/context';
import { deleteSetting, getSetting, setSetting } from '../settings/settings-repository';
import type { RestTimer } from './rest-timer';

const REST_TIMER_KEY = 'rest_timer';

function parse(raw: string): RestTimer | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const { endsAt, durationSeconds } = value as Record<string, unknown>;
    return typeof endsAt === 'number' && typeof durationSeconds === 'number' ? { endsAt, durationSeconds } : null;
  } catch {
    return null;
  }
}

export function loadRestTimer(ctx: RepoContext, now: number): RestTimer | null {
  const raw = getSetting(ctx, REST_TIMER_KEY);
  const timer = raw ? parse(raw) : null;
  return timer && timer.endsAt > now ? timer : null;
}

export function saveRestTimer(ctx: RepoContext, timer: RestTimer | null): void {
  if (timer) setSetting(ctx, REST_TIMER_KEY, JSON.stringify(timer));
  else deleteSetting(ctx, REST_TIMER_KEY);
}
