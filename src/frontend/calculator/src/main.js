/**
 * Application bootstrap (TASK-001).
 * Wires the Calculation State Manager, Input Controller, Display, Keypad,
 * and Keyboard Handler together. No server-side state: calculator data
 * lives in browser memory for the active session only, and after the
 * static assets load, inputs/expressions/results are processed only in the
 * browser and are not sent to any server, API, or third party.
 */

import { createStateManager } from './calculator/state-manager.js';
import { createInputController } from './calculator/input-controller.js';
import { createDisplay } from './components/display.js';
import { createKeypad } from './components/keypad.js';
import { attachKeyboardHandler } from './keyboard-handler.js';

export function bootstrapCalculator(rootElement) {
  const stateManager = createStateManager();
  const inputController = createInputController(stateManager);
  const display = createDisplay(rootElement);
  createKeypad(rootElement, inputController);

  const originalDispatch = inputController.dispatch;
  inputController.dispatch = (event) => {
    const state = originalDispatch(event);
    display.render(state);
    return state;
  };

  const detachKeyboard = attachKeyboardHandler(window, inputController);

  return { stateManager, inputController, display, detachKeyboard };
}

function init() {
  const root = document.getElementById('calculator-app');
  if (root) {
    bootstrapCalculator(root);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
