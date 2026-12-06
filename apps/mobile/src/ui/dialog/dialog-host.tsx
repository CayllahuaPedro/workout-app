import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { colors, radii, spacing } from '../theme';
import { dialogStore, type DialogButton } from './dialog-store';
import { useDialog } from './use-dialog';
import { useT } from '../../i18n/use-language';

function dismissIndex(buttons: DialogButton[]): number {
  return buttons.findIndex((button) => button.style === 'cancel');
}

export function DialogHost() {
  const dialog = useDialog();
  const t = useT();
  if (!dialog) return null;
  const cancelIndex = dismissIndex(dialog.buttons);
  const dismiss = () => (cancelIndex >= 0 ? dialogStore.press(cancelIndex) : dialogStore.dismiss());

  return (
    <Modal visible transparent animationType="none" onRequestClose={dismiss} statusBarTranslucent navigationBarTranslucent>
      <Animated.View entering={FadeIn.duration(150)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityLabel={t('common.close')} />
        <Animated.View entering={ZoomIn.duration(180).withInitialValues({ transform: [{ scale: 0.92 }] })} style={styles.card} accessibilityRole="alert">
          <Text style={styles.title}>{dialog.title}</Text>
          {dialog.message ? <Text style={styles.message}>{dialog.message}</Text> : null}
          <View style={styles.buttons}>
            {dialog.buttons.map((button, index) => (
              <Pressable
                key={button.text}
                onPress={() => dialogStore.press(index)}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={[styles.buttonText, button.style === 'cancel' && styles.cancel, button.style === 'destructive' && styles.destructive]}>
                  {button.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.55)', justifyContent: 'center', padding: spacing.xl },
  card: { backgroundColor: colors.bar, borderRadius: radii.lg + 6, paddingTop: spacing.xl, paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  title: { color: colors.text, fontSize: 19, fontWeight: '700' },
  message: { color: colors.textMuted, fontSize: 15, lineHeight: 21, marginTop: spacing.sm },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.xs, marginTop: spacing.lg },
  button: { paddingVertical: spacing.md, paddingHorizontal: spacing.md, borderRadius: radii.md },
  pressed: { backgroundColor: colors.surface },
  buttonText: { color: colors.accent, fontSize: 15, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  cancel: { color: colors.textMuted },
  destructive: { color: colors.danger },
});
