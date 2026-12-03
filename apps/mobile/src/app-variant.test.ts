import { describe, expect, it } from 'vitest';
import { resolveAppIdentity } from './app-variant';

describe('resolveAppIdentity', () => {
  it('keeps the production identity by default', () => {
    expect(resolveAppIdentity(undefined)).toEqual({ name: 'Workout', androidPackage: 'com.peter.workout' });
  });

  it('uses a separate identity for development', () => {
    expect(resolveAppIdentity('development')).toEqual({ name: 'Workout Dev', androidPackage: 'com.peter.workout.dev' });
  });
});
