import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { deleteSetting, getDefaultRestSeconds, getSetting, setDefaultRestSeconds, setSetting } from './settings-repository';

describe('settings repository', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('stores, overwrites and deletes values', () => {
    setSetting(ctx, 'k', 'a');
    setSetting(ctx, 'k', 'b');
    expect(getSetting(ctx, 'k')).toBe('b');
    deleteSetting(ctx, 'k');
    expect(getSetting(ctx, 'k')).toBeUndefined();
  });

  it('defaults rest time to 120 seconds', () => {
    expect(getDefaultRestSeconds(ctx)).toBe(120);
  });

  it('stores the default rest time', () => {
    setDefaultRestSeconds(ctx, 90);
    expect(getDefaultRestSeconds(ctx)).toBe(90);
  });

  it('rejects rest times outside 15 to 600 seconds', () => {
    expect(() => setDefaultRestSeconds(ctx, 10)).toThrow('Rest time must be between 15 and 600 seconds');
    expect(() => setDefaultRestSeconds(ctx, 601)).toThrow('Rest time must be between 15 and 600 seconds');
  });
});
