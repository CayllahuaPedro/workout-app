import { describe, expect, it, vi } from 'vitest';
import type { LanguageSettings } from '../features/settings/language-settings';
import { createLanguageStore } from './language-store';

const EN: LanguageSettings = { appLanguage: 'en', exerciseLanguage: 'en', bilingualSearch: true };

describe('language store', () => {
  it('reads the settings once and returns the same object until they change', () => {
    const read = vi.fn(() => ({ ...EN }));
    const store = createLanguageStore(read, vi.fn());

    const first = store.get();

    expect(store.get()).toBe(first);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('writes a change, re-reads it and notifies subscribers', () => {
    let saved = { ...EN };
    const store = createLanguageStore(
      () => ({ ...saved }),
      (patch) => {
        saved = { ...saved, ...patch };
      },
    );
    const listener = vi.fn();
    store.subscribe(listener);
    store.get();

    store.update({ appLanguage: 'es' });

    expect(store.get().appLanguage).toBe('es');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps the current settings when the write fails', () => {
    const store = createLanguageStore(
      () => ({ ...EN }),
      () => {
        throw new Error('disk full');
      },
    );
    const before = store.get();

    expect(() => store.update({ appLanguage: 'es' })).toThrow('disk full');
    expect(store.get()).toBe(before);
  });
});
