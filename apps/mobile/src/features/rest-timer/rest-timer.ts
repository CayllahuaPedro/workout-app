export interface RestTimer {
  endsAt: number;
  durationSeconds: number;
}

export function startRestTimer(durationSeconds: number, now: number): RestTimer {
  return { endsAt: now + durationSeconds * 1_000, durationSeconds };
}

export function remainingSeconds(timer: RestTimer | null, now: number): number {
  if (!timer) return 0;
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1_000));
}

export function adjustRestTimer(timer: RestTimer, deltaSeconds: number, now: number): RestTimer | null {
  const endsAt = timer.endsAt + deltaSeconds * 1_000;
  if (endsAt <= now) return null;
  return { endsAt, durationSeconds: Math.max(1, timer.durationSeconds + deltaSeconds) };
}

export function remainingFraction(timer: RestTimer, now: number): number {
  return Math.min(1, Math.max(0, (timer.endsAt - now) / (timer.durationSeconds * 1_000)));
}

const END_HAPTIC_WINDOW_MS = 1_500;

export function endedJustNow(timer: RestTimer, now: number): boolean {
  const sinceEnd = now - timer.endsAt;
  return sinceEnd >= 0 && sinceEnd < END_HAPTIC_WINDOW_MS;
}
