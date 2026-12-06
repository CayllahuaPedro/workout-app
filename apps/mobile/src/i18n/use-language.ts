import { useCallback } from 'react';
import { useQuery } from '../db/use-query';
import type { Exercise } from '../features/exercises/exercise-repository';
import { exerciseSearchNames, localizedExerciseName } from '../features/exercises/exercise-names';
import { getLanguageSettings } from '../features/settings/language-settings';
import type { StringKey } from './strings';
import { translate, type TranslateParams } from './translate';

export function useLanguageSettings() {
  return useQuery(getLanguageSettings, []);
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
