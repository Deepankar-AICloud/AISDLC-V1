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

describe('Display, responsiveness, and response time (TASK-014)', () => {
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

  it('renders the current entry as the user types', () => {
    clickButton(root, '1');
    clickButton(root, '2');
    expect(getDisplay(root).textContent).toBe('12');
  });

  it('renders a calculation result', () => {
    clickButton(root, '7');
    clickButton(root, '+');
    clickButton(root, '3');
    clickButton(root, '=');
    expect(getDisplay(root).textContent).toBe('10');
  });

  it('renders an error message visibly and distinctly', () => {
    clickButton(root, '1');
    clickButton(root, '÷');
    clickButton(root, '0');
    clickButton(root, '=');
    const display = getDisplay(root);
    expect(display.classList.contains('calculator-display--error')).toBe(true);
    expect(display.getAttribute('aria-live')).toBe('polite');
  });

  it('displays the calculation result within one second (functional measurement)', () => {
    const start = performance.now();
    clickButton(root, '4');
    clickButton(root, '+');
    clickButton(root, '5');
    clickButton(root, '=');
    const elapsedMs = performance.now() - start;
    expect(getDisplay(root).textContent).toBe('9');
    expect(elapsedMs).toBeLessThan(1000);
  });

  it('mounts the keypad grid element the responsive stylesheet targets', () => {
    // jsdom does not lay out CSS, so this only confirms the hook element the
    // stylesheet's media queries target exists and renders buttons. Real
    // rendered layout at mobile/desktop widths across browsers is verified
    // by the cross-browser Playwright suite in tests/e2e/responsive.spec.js.
    const keypad = root.querySelector('.calculator-keypad');
    expect(keypad).not.toBeNull();
    expect(root.querySelectorAll('.calculator-btn').length).toBeGreaterThan(0);
  });
});
