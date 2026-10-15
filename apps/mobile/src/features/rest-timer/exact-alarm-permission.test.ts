import { describe, expect, it } from 'vitest';
import appConfig from '../../../app.json';

describe('rest timer alarm permissions', () => {
  it('declares exact alarm permissions so the rest notification fires on time with the screen locked', () => {
    expect(appConfig.expo.android.permissions).toEqual(
      expect.arrayContaining(['android.permission.USE_EXACT_ALARM', 'android.permission.SCHEDULE_EXACT_ALARM']),
    );
  });
});
