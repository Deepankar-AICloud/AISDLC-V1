/**
 * Error Handler (ARCH-COMP-006).
 * Converts Calculation Engine invalid-operation conditions into a visible,
 * non-crashing display state (TASK-007). The calculator remains usable
 * (C/AC/backspace/new entry) after an error is shown.
 */

const MESSAGES = Object.freeze({
  DIVIDE_BY_ZERO: 'Error: Division by zero',
  OVERFLOW: 'Error: Number too large',
  INVALID_OPERAND: 'Error: Invalid input',
  UNSUPPORTED_OPERATOR: 'Error: Invalid operation',
});

const DEFAULT_MESSAGE = 'Error: Invalid operation';

/**
 * Converts a thrown/caught error (expected to be an InvalidOperationError,
 * but any Error is tolerated so the UI never crashes) into a display-ready
 * error state.
 */
export function toErrorState(error) {
  const code = error && error.code ? error.code : 'UNKNOWN';
  const message = MESSAGES[code] || DEFAULT_MESSAGE;
  return {
    isError: true,
    code,
    message,
  };
}

/**
 * Runs `fn` and returns either a success state `{ isError: false, value }`
 * or an error state produced by `toErrorState`. Guarantees the caller never
 * receives an uncaught exception from a calculation attempt.
 */
export function guard(fn) {
  try {
    const value = fn();
    return { isError: false, value };
  } catch (error) {
    return toErrorState(error);
  }
}
