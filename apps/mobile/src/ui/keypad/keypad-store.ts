import { applyKey, stepValue, type KeypadKey } from './keypad-input';

export interface KeypadField {
  id: string;
  kind: 'weight' | 'reps';
  order: number[];
  getText(): string;
  setText(text: string): void;
  focus(): void;
  blur(): void;
  takeFreshInput(): boolean;
}

const STEP = { weight: 2.5, reps: 1 } as const;

function compareOrder(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function createKeypadStore() {
  const fields = new Map<string, KeypadField>();
  const listeners = new Set<() => void>();
  let activeId: string | null = null;

  function setActive(id: string | null) {
    if (id === activeId) return;
    activeId = id;
    listeners.forEach((listener) => listener());
  }

  function active() {
    return activeId ? fields.get(activeId) : undefined;
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    activeKind: () => active()?.kind ?? null,
    register(field: KeypadField) {
      fields.set(field.id, field);
      return () => {
        fields.delete(field.id);
        if (activeId === field.id) setActive(null);
      };
    },
    focused: (id: string) => setActive(id),
    blurred(id: string) {
      if (activeId === id) setActive(null);
    },
    press(key: KeypadKey) {
      const field = active();
      if (!field) return;
      const base = field.takeFreshInput() ? '' : field.getText();
      field.setText(applyKey(base, key, { decimal: field.kind === 'weight' }));
    },
    step(sign: 1 | -1) {
      const field = active();
      if (field) field.setText(stepValue(field.getText(), sign * STEP[field.kind]));
    },
    next() {
      const current = active();
      if (!current) return;
      const following = [...fields.values()]
        .filter((field) => compareOrder(field.order, current.order) > 0)
        .sort((a, b) => compareOrder(a.order, b.order))[0];
      if (!following) {
        current.blur();
        setActive(null);
        return;
      }
      setActive(following.id);
      following.focus();
    },
    hide() {
      active()?.blur();
      setActive(null);
    },
  };
}

export const keypadStore = createKeypadStore();
