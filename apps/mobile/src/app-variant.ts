export interface AppIdentity {
  name: string;
  androidPackage: string;
}

const PRODUCTION: AppIdentity = { name: 'Workout', androidPackage: 'com.peter.workout' };
const DEVELOPMENT: AppIdentity = { name: 'Workout Dev', androidPackage: 'com.peter.workout.dev' };

export function resolveAppIdentity(variant: string | undefined): AppIdentity {
  return variant === 'development' ? DEVELOPMENT : PRODUCTION;
}
