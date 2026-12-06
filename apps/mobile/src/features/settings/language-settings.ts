import type { RepoContext } from '../../db/context';
import { getSetting, setSetting } from './settings-repository';

export type Language = 'en' | 'es';

export interface LanguageSettings {
  appLanguage: Language;
  exerciseLanguage: Language;
  bilingualSearch: boolean;
}

const KEYS = { appLanguage: 'app_language', exerciseLanguage: 'exercise_language', bilingualSearch: 'bilingual_search' } as const;

function readLanguage(value: string | undefined): Language {
  return value === 'es' ? 'es' : 'en';
}

export function getLanguageSettings(ctx: RepoContext): LanguageSettings {
  return {
    appLanguage: readLanguage(getSetting(ctx, KEYS.appLanguage)),
    exerciseLanguage: readLanguage(getSetting(ctx, KEYS.exerciseLanguage)),
    bilingualSearch: getSetting(ctx, KEYS.bilingualSearch) !== 'false',
  };
}

export function updateLanguageSettings(ctx: RepoContext, patch: Partial<LanguageSettings>): void {
  if (patch.appLanguage) setSetting(ctx, KEYS.appLanguage, patch.appLanguage);
  if (patch.exerciseLanguage) setSetting(ctx, KEYS.exerciseLanguage, patch.exerciseLanguage);
  if (patch.bilingualSearch !== undefined) setSetting(ctx, KEYS.bilingualSearch, String(patch.bilingualSearch));
}
