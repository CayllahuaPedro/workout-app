import type { Language, LanguageSettings } from '../settings/language-settings';
import { EXERCISE_CATALOG } from './catalog/exercise-catalog';
import SPANISH_BY_SLUG from './catalog/exercise-names-es.json';

interface SpanishName {
  name: string;
  aliases: string[];
}

const SPANISH_BY_NAME = new Map<string, SpanishName>(
  EXERCISE_CATALOG.flatMap((exercise) => {
    const spanish = (SPANISH_BY_SLUG as Record<string, SpanishName | undefined>)[exercise.slug];
    return spanish ? [[exercise.name, spanish] as const] : [];
  }),
);

export function localizedExerciseName(name: string, language: Language): string {
  return language === 'es' ? (SPANISH_BY_NAME.get(name)?.name ?? name) : name;
}

export function exerciseSearchNames(name: string, settings: Pick<LanguageSettings, 'exerciseLanguage' | 'bilingualSearch'>): string[] {
  const spanish = SPANISH_BY_NAME.get(name);
  const spanishNames = spanish ? [spanish.name, ...spanish.aliases] : [];
  if (settings.bilingualSearch) return [name, ...spanishNames];
  return settings.exerciseLanguage === 'es' && spanish ? spanishNames : [name];
}
