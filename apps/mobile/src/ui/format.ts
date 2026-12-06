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
