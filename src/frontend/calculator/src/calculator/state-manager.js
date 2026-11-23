/**
 * Calculation State Manager (ARCH-COMP-004).
 * Holds current entry, operands, pending operation, and result in browser
 * memory for the active session only (TASK-005). No server-side session,
 * database, or storage is used; state is scoped to this client instance.
 */

import { compute, percentage, percentageOf } from './engine.js';
import { guard } from './error-handler.js';

const MAX_DIGITS = 16;

function initialState() {
  return {
    currentEntry: '0',
    previousValue: null,
    operator: null,
    overwrite: false,
    isError: false,
    errorMessage: null,
  };
}

/**
 * Creates an independent calculation state instance. Each instance
 * represents one browser session's in-memory state; no state is shared
 * across instances.
 */
export function createStateManager() {
  let state = initialState();

  function getState() {
    return { ...state };
  }

  function setError(errorState) {
    state = {
      ...state,
      isError: true,
      errorMessage: errorState.message,
      currentEntry: errorState.message,
    };
  }

  function inputDigit(digit) {
    if (state.isError) {
      allClear();
    }
    if (state.overwrite || state.currentEntry === '0') {
      state = { ...state, currentEntry: digit, overwrite: false };
      return getState();
    }
    if (state.currentEntry.replace(/[-.]/g, '').length >= MAX_DIGITS) {
      return getState();
    }
    state = { ...state, currentEntry: state.currentEntry + digit };
    return getState();
  }

  function inputDecimal() {
    if (state.isError) {
      allClear();
    }
    if (state.overwrite) {
      state = { ...state, currentEntry: '0.', overwrite: false };
      return getState();
    }
    if (!state.currentEntry.includes('.')) {
      state = { ...state, currentEntry: `${state.currentEntry}.` };
    }
    return getState();
  }

  function chooseOperator(operator) {
    if (state.isError) {
      return getState();
    }
    const entryValue = parseFloat(state.currentEntry);
    if (state.previousValue !== null && state.operator && !state.overwrite) {
      const result = guard(() => compute(state.previousValue, state.operator, entryValue));
      if (result.isError) {
        setError(result);
        return getState();
      }
      state = {
        ...state,
        previousValue: result.value,
        currentEntry: String(result.value),
        operator,
        overwrite: true,
      };
      return getState();
    }
    state = {
      ...state,
      previousValue: entryValue,
      operator,
      overwrite: true,
    };
    return getState();
  }

  function calculate() {
    if (state.isError) {
      return getState();
    }
    if (state.operator === null || state.previousValue === null) {
      return getState();
    }
    const entryValue = parseFloat(state.currentEntry);
    const result = guard(() => compute(state.previousValue, state.operator, entryValue));
    if (result.isError) {
      setError(result);
      return getState();
    }
    state = {
      currentEntry: String(result.value),
      previousValue: null,
      operator: null,
      overwrite: true,
      isError: false,
      errorMessage: null,
    };
    return getState();
  }

  function applyPercentage() {
    if (state.isError) {
      return getState();
    }
    const entryValue = parseFloat(state.currentEntry);
    const result = guard(() => {
      if (state.previousValue !== null && state.operator) {
        return percentageOf(state.previousValue, entryValue);
      }
      return percentage(entryValue);
    });
    if (result.isError) {
      setError(result);
      return getState();
    }
    state = { ...state, currentEntry: String(result.value), overwrite: true };
    return getState();
  }

  /** Clear (C): resets only the current entry. */
  function clearEntry() {
    state = { ...state, currentEntry: '0', overwrite: false, isError: false, errorMessage: null };
    return getState();
  }

  /** All Clear (AC): resets the entire calculation state. */
  function allClear() {
    state = initialState();
    return getState();
  }

  /** Backspace: removes the last character of the current entry. */
  function backspace() {
    if (state.isError) {
      allClear();
      return getState();
    }
    if (state.overwrite) {
      return getState();
    }
    const next = state.currentEntry.length > 1 ? state.currentEntry.slice(0, -1) : '0';
    state = { ...state, currentEntry: next };
    return getState();
  }

  return {
    getState,
    inputDigit,
    inputDecimal,
    chooseOperator,
    calculate,
    applyPercentage,
    clearEntry,
    allClear,
    backspace,
  };
}
