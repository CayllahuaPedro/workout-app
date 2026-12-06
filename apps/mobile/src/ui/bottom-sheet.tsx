import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing } from './theme';
import { useT } from '../i18n/use-language';

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose(): void;
  children: ReactNode;
}

export function BottomSheet({ visible, title, onClose, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={styles.root} behavior="padding">
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')} />
        <SlideUp style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.handle} />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {children}
        </SlideUp>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const START_OFFSET = 600;

function SlideUp({ style, children }: { style: ComponentProps<typeof View>['style']; children: ReactNode }) {
  const offset = useSharedValue(START_OFFSET);
  useEffect(() => {
    offset.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [offset]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  return <Animated.View style={[style, slide]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: {
    maxHeight: '70%',
    backgroundColor: colors.bar,
    borderTopLeftRadius: radii.lg + 6,
    borderTopRightRadius: radii.lg + 6,
    paddingTop: spacing.sm,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.md },
  title: { color: colors.text, fontSize: 17, fontWeight: '700', paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
});
