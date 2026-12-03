import * as Haptics from 'expo-haptics';
import { AppState } from 'react-native';

export const haptics = {
  success() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
  light() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  timerEnd() {
    if (AppState.currentState === 'active') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },
};
