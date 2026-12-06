import { showDialog } from './dialog/dialog-store';
import { appContext } from '../db/client';
import { getLanguageSettings } from '../features/settings/language-settings';
import { translate } from '../i18n/translate';

export function showError(error: unknown): void {
  const language = getLanguageSettings(appContext).appLanguage;
  showDialog(translate(language, 'dialog.errorTitle'), error instanceof Error ? error.message : String(error), [
    { text: translate(language, 'common.ok') },
  ]);
}
