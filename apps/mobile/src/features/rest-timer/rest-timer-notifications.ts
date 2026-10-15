import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'rest-timer';
const NOTIFICATION_ID = 'rest-timer';

export async function setupRestTimerNotifications(): Promise<boolean> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Rest timer',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400],
    sound: 'default',
  });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function scheduleRestEnd(endsAt: number): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_ID,
      content: { title: 'Rest is over', body: 'Time for your next set' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round((endsAt - Date.now()) / 1_000)),
        channelId: CHANNEL_ID,
      },
    });
  } catch (error) {
    console.warn('Rest timer notification could not be scheduled', error);
  }
}

export async function cancelRestEnd(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  } catch (error) {
    console.warn('Rest timer notification could not be cancelled', error);
  }
}
