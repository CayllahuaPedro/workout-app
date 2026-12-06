import type { Language, LanguageSettings } from '../settings/language-settings';
import { EXERCISE_CATALOG } from './catalog/exercise-catalog';
import SPANISH_BY_SLUG from './catalog/exercise-names-es.json';
import { LEGACY_SEED_MAP } from './catalog/legacy-seed-map';

interface SpanishName {
  name: string;
  aliases: string[];
}

const SPANISH = SPANISH_BY_SLUG as Record<string, SpanishName | undefined>;
const CATALOG_BY_DATASET_ID = new Map(EXERCISE_CATALOG.map((exercise) => [exercise.datasetId, exercise]));
const LEGACY_NAMES = LEGACY_SEED_MAP.flatMap((mapping) => {
  const entry = mapping.datasetId ? CATALOG_BY_DATASET_ID.get(mapping.datasetId) : undefined;
  return entry ? [{ name: mapping.name, slug: entry.slug }] : [];
});

const SPANISH_BY_NAME = new Map<string, SpanishName>(
  [...EXERCISE_CATALOG, ...LEGACY_NAMES].flatMap(({ name, slug }) => {
    const spanish = SPANISH[slug];
    return spanish ? [[name, spanish] as const] : [];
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
