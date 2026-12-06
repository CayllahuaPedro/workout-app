export const KEY_HEIGHT = 54;
export const KEY_GAP = 8;
export const KEYPAD_PADDING = 12;

export function keypadHeight(bottomInset: number): number {
  return KEY_HEIGHT * 4 + KEY_GAP * 3 + KEYPAD_PADDING * 2 + bottomInset;
}
