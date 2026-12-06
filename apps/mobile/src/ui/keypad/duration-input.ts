export function durationDigitsToSeconds(digits: string): number {
  if (digits === '') return 0;
  const value = Number.parseInt(digits, 10);
  return Math.floor(value / 100) * 60 + (value % 100);
}

export function secondsToDurationDigits(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes === 0 ? String(rest) : `${minutes}${String(rest).padStart(2, '0')}`;
}

export function formatDurationDigits(digits: string): string {
  const padded = digits.padStart(3, '0');
  return `${Number.parseInt(padded.slice(0, -2), 10)}:${padded.slice(-2)}`;
}

export function stepDuration(digits: string, deltaSeconds: number): string {
  return secondsToDurationDigits(Math.max(0, durationDigitsToSeconds(digits) + deltaSeconds));
}
