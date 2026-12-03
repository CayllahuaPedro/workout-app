export function toggleFilter<T>(current: T | undefined, tapped: T | undefined): T | undefined {
  return tapped === current ? undefined : tapped;
}
