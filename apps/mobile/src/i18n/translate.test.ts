import { describe, expect, it } from 'vitest';
import { translate } from './translate';

describe('translate', () => {
  it('returns the text in the chosen language', () => {
    expect(translate('es', 'settings.title')).toBe('Ajustes');
    expect(translate('en', 'settings.title')).toBe('Settings');
  });

  it('fills placeholders', () => {
    expect(translate('es', 'routines.deleteTitle', { name: 'Push' })).toBe('¿Borrar Push?');
  });
});
