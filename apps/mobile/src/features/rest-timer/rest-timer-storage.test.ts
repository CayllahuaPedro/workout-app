import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { setSetting } from '../settings/settings-repository';
import { loadRestTimer, saveRestTimer } from './rest-timer-storage';

describe('rest timer storage', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('restores a running timer after a restart', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    expect(loadRestTimer(ctx, 5_000)).toEqual({ endsAt: 10_000, durationSeconds: 90 });
  });

  it('drops a timer that expired while the app was closed', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    expect(loadRestTimer(ctx, 10_000)).toBeNull();
  });

  it('returns null after clearing', () => {
    saveRestTimer(ctx, { endsAt: 10_000, durationSeconds: 90 });
    saveRestTimer(ctx, null);
    expect(loadRestTimer(ctx, 0)).toBeNull();
  });

  it('ignores corrupted data', () => {
    setSetting(ctx, 'rest_timer', '{not json');
    expect(loadRestTimer(ctx, 0)).toBeNull();
    setSetting(ctx, 'rest_timer', '{"endsAt":"soon"}');
    expect(loadRestTimer(ctx, 0)).toBeNull();
  });
});
