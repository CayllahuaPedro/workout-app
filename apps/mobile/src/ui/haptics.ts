import * as Haptics from 'expo-haptics';
import { AppState, Platform } from 'react-native';

const { AndroidHaptics } = Haptics;

function play(android: Haptics.AndroidHaptics, ios: () => Promise<void>) {
  void (Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios());
}

export const haptics = {
  key() {
    play(AndroidHaptics.Keyboard_Tap, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  press() {
    play(AndroidHaptics.Virtual_Key, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  tick() {
    play(AndroidHaptics.Segment_Tick, () => Haptics.selectionAsync());
  },
  dragStart() {
    play(AndroidHaptics.Drag_Start, () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  },
  confirm() {
    play(AndroidHaptics.Confirm, () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  },
  reject() {
    play(AndroidHaptics.Reject, () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  },
  timerEnd() {
    if (AppState.currentState === 'active') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },
};

export type HapticKind = Exclude<keyof typeof haptics, 'timerEnd'>;
