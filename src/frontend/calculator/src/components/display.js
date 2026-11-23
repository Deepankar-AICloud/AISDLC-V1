/**
 * Display Component (ARCH-COMP-001).
 * Renders current entry, results, and error messages (TASK-013).
 */

/**
 * Creates a display bound to a DOM element. Call `render(state)` whenever
 * the calculation state changes.
 */
export function createDisplay(rootElement) {
  const output = document.createElement('div');
  output.className = 'calculator-display';
  output.setAttribute('role', 'status');
  output.setAttribute('aria-live', 'polite');
  rootElement.appendChild(output);

  function render(state) {
    output.textContent = state.currentEntry;
    output.classList.toggle('calculator-display--error', Boolean(state.isError));
  }

  render({ currentEntry: '0', isError: false });

  return { element: output, render };
}
