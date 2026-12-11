import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createKeypadStore, type KeypadField } from './keypad-store';

function field(id: string, order: number[], kind: KeypadField['kind'] = 'reps', text = '') {
  let value = text;
  return {
    id,
    kind,
    order,
    getText: () => value,
    setText: vi.fn((next: string) => {
      value = next;
    }),
    focus: vi.fn(),
    blur: vi.fn(),
    takeFreshInput: vi.fn(() => false),
  };
}

describe('keypad store', () => {
  let store: ReturnType<typeof createKeypadStore>;

  beforeEach(() => {
    store = createKeypadStore();
  });

  it('types into the focused field', () => {
    const weight = field('w', [0, 0, 0], 'weight', '2');
    store.register(weight);
    store.focused('w');

    store.press('5');
    store.press('.');

    expect(weight.setText).toHaveBeenLastCalledWith('25.');
  });

  it('replaces the value on the first key after focusing', () => {
    const reps = { ...field('r', [0, 0, 1], 'reps', '8'), takeFreshInput: vi.fn(() => true) };
    store.register(reps);
    store.focused('r');

    store.press('1');

    expect(reps.setText).toHaveBeenLastCalledWith('1');
  });

  it('steps weight by 2.5 and reps by 1', () => {
    const weight = field('w', [0, 0, 0], 'weight', '20');
    const reps = field('r', [0, 0, 1], 'reps', '8');
    store.register(weight);
    store.register(reps);

    store.focused('w');
    store.step(1);
    store.focused('r');
    store.step(-1);

    expect(weight.setText).toHaveBeenLastCalledWith('22.5');
    expect(reps.setText).toHaveBeenLastCalledWith('7');
  });

  it('edits durations as clock digits stepping by 15 seconds', () => {
    const rest = field('t', [0, 9, 0], 'duration', '130');
    store.register(rest);
    store.focused('t');

    store.press('.');
    store.step(1);
    store.press('5');
    store.press('5');

    expect(rest.setText).toHaveBeenNthCalledWith(1, '130');
    expect(rest.setText).toHaveBeenNthCalledWith(2, '145');
    expect(rest.setText).toHaveBeenLastCalledWith('1455');
  });

  it('moves to the next field in order regardless of registration order', () => {
    const second = field('b', [0, 1, 0]);
    const first = field('a', [0, 0, 1]);
    store.register(second);
    store.register(first);
    store.focused('a');

    store.next();

    expect(second.focus).toHaveBeenCalledOnce();
    expect(store.activeKind()).toBe('reps');
  });

  it('closes after the last field', () => {
    const only = field('a', [0, 0, 0]);
    store.register(only);
    store.focused('a');

    store.next();

    expect(only.blur).toHaveBeenCalledOnce();
    expect(store.activeKind()).toBeNull();
  });

  it('ignores the blur of a field it already moved away from', () => {
    const a = field('a', [0, 0, 0]);
    const b = field('b', [0, 0, 1]);
    store.register(a);
    store.register(b);
    store.focused('a');

    store.next();
    store.blurred('a');

    expect(store.activeKind()).toBe('reps');
  });

  it('closes when the active field unmounts', () => {
    const unregister = store.register(field('a', [0, 0, 0]));
    store.focused('a');
    unregister();
    expect(store.activeKind()).toBeNull();
  });

  it('consumes the back action by hiding an open keypad', () => {
    const reps = field('r', [0, 0, 0]);
    store.register(reps);
    store.focused('r');

    expect(store.back()).toBe(true);
    expect(reps.blur).toHaveBeenCalled();
    expect(store.activeKind()).toBeNull();
  });

  it('lets the back action through when the keypad is closed', () => {
    expect(store.back()).toBe(false);
  });

  it('tells each field whether it is the active one as focus moves', () => {
    store.register(field('a', [0, 0, 0]));
    store.register(field('b', [0, 0, 1]));
    const listener = vi.fn();
    store.subscribe(listener);

    store.focused('a');
    expect(store.isActive('a')).toBe(true);

    store.next();
    expect(store.isActive('a')).toBe(false);
    expect(store.isActive('b')).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
