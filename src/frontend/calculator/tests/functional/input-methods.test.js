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

function pressKey(key) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('Mouse and keyboard input equivalence (TASK-012)', () => {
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

  it('produces the same result for 6+4= via mouse clicks and via keyboard', () => {
    clickButton(root, '6');
    clickButton(root, '+');
    clickButton(root, '4');
    clickButton(root, '=');
    const mouseResult = getDisplay(root).textContent;

    app.detachKeyboard();
    document.body.innerHTML = '<main id="calculator-app"></main>';
    root = document.getElementById('calculator-app');
    app = bootstrapCalculator(root);

    pressKey('6');
    pressKey('+');
    pressKey('4');
    pressKey('Enter');
    const keyboardResult = getDisplay(root).textContent;

    expect(keyboardResult).toBe(mouseResult);
    expect(keyboardResult).toBe('10');
  });

  it('supports the agreed keyboard mappings for operators and controls', () => {
    pressKey('9');
    pressKey('-');
    pressKey('3');
    pressKey('Enter');
    expect(getDisplay(root).textContent).toBe('6');

    pressKey('Escape'); // all clear
    expect(getDisplay(root).textContent).toBe('0');

    pressKey('8');
    pressKey('Backspace');
    expect(getDisplay(root).textContent).toBe('0');

    pressKey('2');
    pressKey('x'); // multiply mapping
    pressKey('5');
    pressKey('=');
    expect(getDisplay(root).textContent).toBe('10');
  });

  it('supports decimal entry and percentage via keyboard', () => {
    pressKey('5');
    pressKey('0');
    pressKey('%');
    expect(getDisplay(root).textContent).toBe('0.5');
  });
});
