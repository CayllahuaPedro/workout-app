import type { LanguageSettings } from '../features/settings/language-settings';

export function createLanguageStore(read: () => LanguageSettings, write: (patch: Partial<LanguageSettings>) => void) {
  let cached: LanguageSettings | null = null;
  const listeners = new Set<() => void>();

  function get(): LanguageSettings {
    cached ??= read();
    return cached;
  }

  return {
    get,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch: Partial<LanguageSettings>) {
      write(patch);
      cached = read();
      listeners.forEach((listener) => listener());
    },
  };
}
