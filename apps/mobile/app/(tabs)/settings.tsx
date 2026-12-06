import { StyleSheet, Switch, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import { updateLanguageSettings, type Language, type LanguageSettings } from '../../src/features/settings/language-settings';
import {
  getDefaultRestSeconds,
  MAX_REST_SECONDS,
  MIN_REST_SECONDS,
  setDefaultRestSeconds,
} from '../../src/features/settings/settings-repository';
import { useLanguageSettings, useT } from '../../src/i18n/use-language';
import { formatClock } from '../../src/ui/format';
import { SegmentedControl } from '../../src/ui/segmented-control';
import { Stepper } from '../../src/ui/stepper';
import { colors, radii, spacing } from '../../src/ui/theme';

export default function SettingsScreen() {
  const restSeconds = useQuery(getDefaultRestSeconds, []);
  const languages = useLanguageSettings();
  const t = useT();
  const languageOptions = (['en', 'es'] as const).map((value) => ({ value, label: t(`language.${value}`) }));

  function update(patch: Partial<LanguageSettings>) {
    attemptMutation((ctx) => updateLanguageSettings(ctx, patch));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.section}>{t('settings.restTimer')}</Text>
      <View style={styles.card}>
        <Stepper
          label={t('settings.defaultRest')}
          value={restSeconds}
          step={15}
          min={MIN_REST_SECONDS}
          max={MAX_REST_SECONDS}
          format={formatClock}
          onChange={(value) => attemptMutation((ctx) => setDefaultRestSeconds(ctx, value))}
        />
      </View>
      <Text style={styles.section}>{t('settings.language')}</Text>
      <View style={[styles.card, styles.stack]}>
        <View style={styles.field}>
          <Text style={styles.label}>{t('settings.appLanguage')}</Text>
          <SegmentedControl<Language> options={languageOptions} value={languages.appLanguage} onChange={(appLanguage) => update({ appLanguage })} />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>{t('settings.exerciseLanguage')}</Text>
          <SegmentedControl<Language>
            options={languageOptions}
            value={languages.exerciseLanguage}
            onChange={(exerciseLanguage) => update({ exerciseLanguage })}
          />
        </View>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.label}>{t('settings.bilingualSearch')}</Text>
            <Text style={styles.hint}>{t('settings.bilingualSearchHint')}</Text>
          </View>
          <Switch
            value={languages.bilingualSearch}
            onValueChange={(bilingualSearch) => update({ bilingualSearch })}
            trackColor={{ true: colors.accent, false: colors.surfaceAlt }}
            thumbColor={colors.text}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  section: { color: colors.textMuted, fontWeight: '600', fontSize: 13 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg },
  stack: { gap: spacing.lg },
  field: { gap: spacing.sm },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  hint: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchText: { flex: 1 },
});
