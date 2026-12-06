export type KeypadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'backspace';

const MAX_LENGTH = 5;

export function applyKey(text: string, key: KeypadKey, { decimal }: { decimal: boolean }): string {
  if (key === 'backspace') return text.slice(0, -1);
  if (key === '.') {
    if (!decimal || text.includes('.')) return text;
    return text === '' ? '0.' : `${text}.`;
  }
  if (text.length >= MAX_LENGTH) return text;
  return text === '0' ? key : text + key;
}

export function stepValue(text: string, delta: number): string {
  const current = Number.parseFloat(text);
  const next = Math.max(0, (Number.isFinite(current) ? current : 0) + delta);
  return String(Math.round(next * 100) / 100);
}
