import { describe, it, expect, beforeEach } from 'vitest';
import { createStateManager } from '../../../src/calculator/state-manager.js';
import { createInputController, normalizeEvent } from '../../../src/calculator/input-controller.js';

describe('Input Controller normalization (TASK-010)', () => {
  it('normalizes a digit keypad event', () => {
    expect(normalizeEvent({ type: 'digit', value: '7' })).toEqual({ type: 'digit', value: '7' });
  });

  it('rejects a malformed digit value', () => {
    expect(normalizeEvent({ type: 'digit', value: 'ab' })).toBeNull();
  });

  it('normalizes numeric keyboard keys into digit actions', () => {
    expect(normalizeEvent({ type: 'key', key: '5' })).toEqual({ type: 'digit', value: '5' });
  });

  it('normalizes operator keyboard keys', () => {
    expect(normalizeEvent({ type: 'key', key: '+' })).toEqual({ type: 'operator', operator: '+' });
    expect(normalizeEvent({ type: 'key', key: '/' })).toEqual({ type: 'operator', operator: '/' });
  });

  it('normalizes equals, clear, all-clear, backspace keyboard keys', () => {
    expect(normalizeEvent({ type: 'key', key: 'Enter' })).toEqual({ type: 'equals' });
    expect(normalizeEvent({ type: 'key', key: 'C' })).toEqual({ type: 'clear' });
    expect(normalizeEvent({ type: 'key', key: 'Escape' })).toEqual({ type: 'allClear' });
    expect(normalizeEvent({ type: 'key', key: 'Backspace' })).toEqual({ type: 'backspace' });
  });

  it('returns null for unsupported keyboard input', () => {
    expect(normalizeEvent({ type: 'key', key: 'F1' })).toBeNull();
    expect(normalizeEvent({ type: 'key', key: 'a' })).toBeNull();
  });

  it('returns null for malformed/unrecognized event payloads', () => {
    expect(normalizeEvent(null)).toBeNull();
    expect(normalizeEvent({})).toBeNull();
    expect(normalizeEvent({ type: 'unknown' })).toBeNull();
  });
});

describe('Input Controller dispatch (TASK-010)', () => {
  let sm;
  let controller;

  beforeEach(() => {
    sm = createStateManager();
    controller = createInputController(sm);
  });

  it('dispatches a supported action to the state manager', () => {
    controller.dispatch({ type: 'digit', value: '4' });
    expect(sm.getState().currentEntry).toBe('4');
  });

  it('performs a full calculation sequence through dispatch', () => {
    controller.dispatch({ type: 'key', key: '6' });
    controller.dispatch({ type: 'key', key: '+' });
    controller.dispatch({ type: 'key', key: '4' });
    const state = controller.dispatch({ type: 'key', key: 'Enter' });
    expect(state.currentEntry).toBe('10');
  });

  it('leaves state unchanged and usable for unsupported/invalid input', () => {
    const before = sm.getState();
    controller.dispatch({ type: 'key', key: 'F5' });
    expect(sm.getState()).toEqual(before);
    controller.dispatch({ type: 'digit', value: '9' });
    expect(sm.getState().currentEntry).toBe('9');
  });
});
