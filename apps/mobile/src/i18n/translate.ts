import type { Language } from '../features/settings/language-settings';
import { en, es, type StringKey } from './strings';

const DICTIONARIES = { en, es } as const;

export type TranslateParams = Record<string, string | number>;

export function translate(language: Language, key: StringKey, params?: TranslateParams): string {
  const template = DICTIONARIES[language][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}
