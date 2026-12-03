import { StyleSheet, Text, View } from 'react-native';
import { attemptMutation } from '../../src/db/attempt-mutation';
import { useQuery } from '../../src/db/use-query';
import {
  getDefaultRestSeconds,
  MAX_REST_SECONDS,
  MIN_REST_SECONDS,
  setDefaultRestSeconds,
} from '../../src/features/settings/settings-repository';
import { formatClock } from '../../src/ui/format';
import { Stepper } from '../../src/ui/stepper';
import { colors, fonts, radii, spacing } from '../../src/ui/theme';

export default function SettingsScreen() {
  const restSeconds = useQuery(getDefaultRestSeconds, []);

  return (
    <View style={styles.container}>
      <Text style={styles.section}>Rest timer</Text>
      <View style={styles.card}>
        <Stepper
          label="Default rest"
          value={restSeconds}
          step={15}
          min={MIN_REST_SECONDS}
          max={MAX_REST_SECONDS}
          format={formatClock}
          onChange={(value) => attemptMutation((ctx) => setDefaultRestSeconds(ctx, value))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, gap: spacing.md },
  section: { color: colors.textMuted, fontFamily: fonts.displaySemi, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg },
});
