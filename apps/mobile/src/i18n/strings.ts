export const en = {
  'settings.title': 'Settings',
  'settings.restTimer': 'Rest timer',
  'settings.defaultRest': 'Default rest',
  'settings.language': 'Language',
  'settings.appLanguage': 'App language',
  'settings.exerciseLanguage': 'Exercise names',
  'settings.bilingualSearch': 'Search in both languages',
  'settings.bilingualSearchHint': 'Find "banco plano" or "bench press" either way.',
  'language.en': 'English',
  'language.es': 'Spanish',
  'routines.deleteTitle': 'Delete {name}?',
} as const;

export type StringKey = keyof typeof en;

export const es: Record<StringKey, string> = {
  'settings.title': 'Ajustes',
  'settings.restTimer': 'Descanso',
  'settings.defaultRest': 'Descanso por defecto',
  'settings.language': 'Idioma',
  'settings.appLanguage': 'Idioma de la app',
  'settings.exerciseLanguage': 'Nombres de ejercicios',
  'settings.bilingualSearch': 'Buscar en ambos idiomas',
  'settings.bilingualSearchHint': 'Encontrá "banco plano" o "bench press" de cualquier forma.',
  'language.en': 'Inglés',
  'language.es': 'Español',
  'routines.deleteTitle': '¿Borrar {name}?',
};
