import { describe, expect, it } from 'vitest';
import { applyKey, stepValue } from './keypad-input';

describe('applyKey', () => {
  it('appends digits', () => {
    expect(applyKey('2', '5', { decimal: true })).toBe('25');
  });

  it('replaces a lone zero instead of adding leading zeros', () => {
    expect(applyKey('0', '7', { decimal: false })).toBe('7');
  });

  it('allows one decimal point only for decimal fields', () => {
    expect(applyKey('', '.', { decimal: true })).toBe('0.');
    expect(applyKey('2.5', '.', { decimal: true })).toBe('2.5');
    expect(applyKey('12', '.', { decimal: false })).toBe('12');
  });

  it('deletes the last character', () => {
    expect(applyKey('27.5', 'backspace', { decimal: true })).toBe('27.');
    expect(applyKey('', 'backspace', { decimal: true })).toBe('');
  });

  it('caps the length to keep values sensible', () => {
    expect(applyKey('99999', '9', { decimal: false })).toBe('99999');
  });
});

describe('stepValue', () => {
  it('adds the step to the current value', () => {
    expect(stepValue('25', 2.5)).toBe('27.5');
    expect(stepValue('', 1)).toBe('1');
  });

  it('never goes below zero', () => {
    expect(stepValue('1', -2.5)).toBe('0');
  });

  it('drops floating point noise', () => {
    expect(stepValue('0.1', 0.2)).toBe('0.3');
  });
});
