import { useCallback, useSyncExternalStore } from 'react';
import { appContext } from '../db/client';
import type { Exercise } from '../features/exercises/exercise-repository';
import { exerciseSearchNames, localizedExerciseName } from '../features/exercises/exercise-names';
import { getLanguageSettings, updateLanguageSettings } from '../features/settings/language-settings';
import { createLanguageStore } from './language-store';
import type { StringKey } from './strings';
import { translate, type TranslateParams } from './translate';

export const languageStore = createLanguageStore(
  () => getLanguageSettings(appContext),
  (patch) => updateLanguageSettings(appContext, patch),
);

export function useLanguageSettings() {
  return useSyncExternalStore(languageStore.subscribe, languageStore.get);
}

export function useT() {
  const { appLanguage } = useLanguageSettings();
  return useCallback((key: StringKey, params?: TranslateParams) => translate(appLanguage, key, params), [appLanguage]);
}

export function useExerciseName() {
  const { exerciseLanguage } = useLanguageSettings();
  return useCallback((name: string) => localizedExerciseName(name, exerciseLanguage), [exerciseLanguage]);
}

export function useExerciseSearchNames() {
  const settings = useLanguageSettings();
  return useCallback((exercise: Exercise) => exerciseSearchNames(exercise.name, settings), [settings]);
}
