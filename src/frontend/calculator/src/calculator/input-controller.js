/**
 * Input Controller (ARCH-COMP-003).
 * Normalizes keypad and keyboard events into calculator actions and
 * validates input before dispatching to the Calculation State Manager
 * (TASK-009). Unsupported input is ignored without corrupting state.
 */

const DIGIT_PATTERN = /^[0-9]$/;

/** Maps raw keyboard key values to normalized calculator actions. */
const KEY_ACTION_MAP = Object.freeze({
  '+': { type: 'operator', operator: '+' },
  '-': { type: 'operator', operator: '-' },
  '*': { type: 'operator', operator: '*' },
  x: { type: 'operator', operator: '*' },
  X: { type: 'operator', operator: '*' },
  '/': { type: 'operator', operator: '/' },
  '.': { type: 'decimal' },
  ',': { type: 'decimal' },
  Enter: { type: 'equals' },
  '=': { type: 'equals' },
  Backspace: { type: 'backspace' },
  Delete: { type: 'allClear' },
  Escape: { type: 'allClear' },
  c: { type: 'clear' },
  C: { type: 'clear' },
  '%': { type: 'percent' },
});

/**
 * Normalizes a raw UI event (keypad click payload or keyboard key) into a
 * calculator action, or returns null when the input is not supported.
 */
export function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  if (raw.type === 'digit') {
    if (typeof raw.value !== 'string' || !DIGIT_PATTERN.test(raw.value)) {
      return null;
    }
    return { type: 'digit', value: raw.value };
  }
  if (raw.type === 'key') {
    const key = raw.key;
    if (typeof key === 'string' && DIGIT_PATTERN.test(key)) {
      return { type: 'digit', value: key };
    }
    const mapped = KEY_ACTION_MAP[key];
    return mapped ? { ...mapped } : null;
  }
  // Already-normalized action payloads (e.g. from keypad components) pass through
  // when their shape matches a known action type.
  if (
    ['digit', 'operator', 'decimal', 'equals', 'backspace', 'clear', 'allClear', 'percent'].includes(
      raw.type,
    )
  ) {
    return { ...raw };
  }
  return null;
}

/**
 * Creates an input controller bound to a given state manager instance.
 * Dispatches normalized actions to the appropriate state-manager method.
 */
export function createInputController(stateManager) {
  function dispatch(rawEvent) {
    const action = normalizeEvent(rawEvent);
    if (!action) {
      return stateManager.getState();
    }
    switch (action.type) {
      case 'digit':
        return stateManager.inputDigit(action.value);
      case 'decimal':
        return stateManager.inputDecimal();
      case 'operator':
        return stateManager.chooseOperator(action.operator);
      case 'equals':
        return stateManager.calculate();
      case 'percent':
        return stateManager.applyPercentage();
      case 'clear':
        return stateManager.clearEntry();
      case 'allClear':
        return stateManager.allClear();
      case 'backspace':
        return stateManager.backspace();
      default:
        return stateManager.getState();
    }
  }

  return { dispatch, normalizeEvent };
}
