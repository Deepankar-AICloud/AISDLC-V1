import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { bootstrapCalculator } from '../../src/main.js';

function getDisplay(root) {
  return root.querySelector('.calculator-display');
}

function clickButton(root, label) {
  const buttons = Array.from(root.querySelectorAll('.calculator-btn'));
  const button = buttons.find((b) => b.textContent === label);
  if (!button) {
    throw new Error(`Button not found: ${label}`);
  }
  button.click();
}

describe('Invalid-operation recovery (TASK-008)', () => {
  let root;
  let app;

  beforeEach(() => {
    document.body.innerHTML = '<main id="calculator-app"></main>';
    root = document.getElementById('calculator-app');
    app = bootstrapCalculator(root);
  });

  afterEach(() => {
    app.detachKeyboard();
  });

  it('shows an error for division by zero without crashing the app', () => {
    clickButton(root, '5');
    clickButton(root, '÷');
    clickButton(root, '0');
    clickButton(root, '=');
    expect(getDisplay(root).textContent).toMatch(/division by zero/i);
    expect(getDisplay(root).classList.contains('calculator-display--error')).toBe(true);
  });

  it('recovers from the error state and allows a valid calculation afterwards', () => {
    clickButton(root, '5');
    clickButton(root, '÷');
    clickButton(root, '0');
    clickButton(root, '=');
    expect(getDisplay(root).textContent).toMatch(/division by zero/i);

    clickButton(root, 'AC');
    clickButton(root, '3');
    clickButton(root, '+');
    clickButton(root, '4');
    clickButton(root, '=');
    expect(getDisplay(root).textContent).toBe('7');
  });

  it('recovers from an error state by entering a new digit directly', () => {
    clickButton(root, '8');
    clickButton(root, '÷');
    clickButton(root, '0');
    clickButton(root, '=');
    expect(app.stateManager.getState().isError).toBe(true);

    clickButton(root, '2');
    const state = app.stateManager.getState();
    expect(state.isError).toBe(false);
    expect(state.currentEntry).toBe('2');
  });
});
