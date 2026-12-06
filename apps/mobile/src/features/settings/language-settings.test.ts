import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { getLanguageSettings, updateLanguageSettings } from './language-settings';
import { setSetting } from './settings-repository';

describe('language settings', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('defaults to English with bilingual search on', () => {
    expect(getLanguageSettings(ctx)).toEqual({ appLanguage: 'en', exerciseLanguage: 'en', bilingualSearch: true });
  });

  it('saves each preference independently', () => {
    updateLanguageSettings(ctx, { appLanguage: 'es' });
    updateLanguageSettings(ctx, { bilingualSearch: false });

    expect(getLanguageSettings(ctx)).toEqual({ appLanguage: 'es', exerciseLanguage: 'en', bilingualSearch: false });
  });

  it('ignores unknown stored values', () => {
    setSetting(ctx, 'exercise_language', 'fr');
    expect(getLanguageSettings(ctx).exerciseLanguage).toBe('en');
  });
});
