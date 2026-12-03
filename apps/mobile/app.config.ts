import type { ConfigContext, ExpoConfig } from 'expo/config';
import { resolveAppIdentity } from './src/app-variant.ts';

export default ({ config }: ConfigContext): ExpoConfig => {
  const identity = resolveAppIdentity(process.env.APP_VARIANT);
  return {
    ...config,
    name: identity.name,
    slug: config.slug ?? 'workout',
    android: { ...config.android, package: identity.androidPackage },
  };
};
