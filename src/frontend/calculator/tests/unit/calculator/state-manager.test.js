import { describe, it, expect, beforeEach } from 'vitest';
import { createStateManager } from '../../../src/calculator/state-manager.js';

describe('Calculation State Manager (TASK-006)', () => {
  let sm;

  beforeEach(() => {
    sm = createStateManager();
  });

  it('starts with an empty/default state', () => {
    const state = sm.getState();
    expect(state.currentEntry).toBe('0');
    expect(state.previousValue).toBeNull();
    expect(state.operator).toBeNull();
    expect(state.isError).toBe(false);
  });

  it('builds a multi-digit entry', () => {
    sm.inputDigit('1');
    sm.inputDigit('2');
    sm.inputDigit('3');
    expect(sm.getState().currentEntry).toBe('123');
  });

  it('supports decimal entry and prevents a second decimal point', () => {
    sm.inputDigit('1');
    sm.inputDecimal();
    sm.inputDigit('5');
    sm.inputDecimal();
    sm.inputDigit('5');
    expect(sm.getState().currentEntry).toBe('1.55');
  });

  it('performs a full add calculation', () => {
    sm.inputDigit('2');
    sm.chooseOperator('+');
    sm.inputDigit('3');
    const state = sm.calculate();
    expect(state.currentEntry).toBe('5');
    expect(state.operator).toBeNull();
  });

  it('chains operations, applying the pending operator first', () => {
    sm.inputDigit('2');
    sm.chooseOperator('+');
    sm.inputDigit('3');
    sm.chooseOperator('*'); // applies 2+3 = 5, then pends *
    expect(sm.getState().currentEntry).toBe('5');
    sm.inputDigit('4');
    const state = sm.calculate();
    expect(state.currentEntry).toBe('20');
  });

  it('clears only the current entry with clearEntry (C)', () => {
    sm.inputDigit('2');
    sm.chooseOperator('+');
    sm.inputDigit('9');
    sm.clearEntry();
    const state = sm.getState();
    expect(state.currentEntry).toBe('0');
    expect(state.previousValue).toBe(2);
    expect(state.operator).toBe('+');
  });

  it('resets everything with allClear (AC)', () => {
    sm.inputDigit('2');
    sm.chooseOperator('+');
    sm.inputDigit('9');
    const state = sm.allClear();
    expect(state.currentEntry).toBe('0');
    expect(state.previousValue).toBeNull();
    expect(state.operator).toBeNull();
  });

  it('supports backspace to remove the last digit', () => {
    sm.inputDigit('1');
    sm.inputDigit('2');
    sm.inputDigit('3');
    sm.backspace();
    expect(sm.getState().currentEntry).toBe('12');
  });

  it('backspace on a single digit resets the entry to 0', () => {
    sm.inputDigit('7');
    sm.backspace();
    expect(sm.getState().currentEntry).toBe('0');
  });

  it('enters an error state on an invalid operation (division by zero)', () => {
    sm.inputDigit('5');
    sm.chooseOperator('/');
    sm.inputDigit('0');
    const state = sm.calculate();
    expect(state.isError).toBe(true);
    expect(state.currentEntry).toMatch(/division by zero/i);
  });

  it('allows editing/new entry after a result (overwrite behavior)', () => {
    sm.inputDigit('2');
    sm.chooseOperator('+');
    sm.inputDigit('3');
    sm.calculate();
    sm.inputDigit('9');
    expect(sm.getState().currentEntry).toBe('9');
  });

  it('recovers from an error state when a new digit is entered', () => {
    sm.inputDigit('5');
    sm.chooseOperator('/');
    sm.inputDigit('0');
    sm.calculate();
    expect(sm.getState().isError).toBe(true);
    sm.inputDigit('7');
    const state = sm.getState();
    expect(state.isError).toBe(false);
    expect(state.currentEntry).toBe('7');
  });
});
