import type { Language } from '../features/settings/language-settings';

const DATE_LOCALES: Record<Language, string> = { en: 'en-GB', es: 'es-AR' };

export function formatKg(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} kg`;
}

export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function formatClock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatDate(ms: number, language: Language = 'en'): string {
  return new Date(ms).toLocaleDateString(DATE_LOCALES[language], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatShortDate(ms: number, language: Language = 'en'): string {
  return new Date(ms).toLocaleDateString(DATE_LOCALES[language], { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(ms: number, language: Language = 'en'): string {
  const locale = DATE_LOCALES[language];
  const date = new Date(ms);
  const weekday = date.toLocaleDateString(locale, { weekday: 'long' });
  const day = date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${weekday}, ${day}, ${time}`;
}

export function formatMonthTitle(ms: number, language: Language = 'en', now: number = Date.now()): string {
  const date = new Date(ms);
  const month = date.toLocaleDateString(DATE_LOCALES[language], { month: 'long' });
  const title = month.charAt(0).toLocaleUpperCase(DATE_LOCALES[language]) + month.slice(1);
  return date.getFullYear() === new Date(now).getFullYear() ? title : `${title} ${date.getFullYear()}`;
}

export function formatSetResult({ weightKg, reps }: { weightKg: number | null; reps: number }): string {
  return weightKg ? `${formatKg(weightKg)} × ${reps}` : `× ${reps}`;
}
