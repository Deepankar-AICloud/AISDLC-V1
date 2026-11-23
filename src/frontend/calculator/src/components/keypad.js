/**
 * Keypad/Button Component (ARCH-COMP-002).
 * Provides mouse-operable calculator controls that send normalized events
 * to the Input Controller (TASK-011).
 */

const BUTTON_LAYOUT = [
  { label: 'AC', action: { type: 'allClear' }, className: 'calculator-btn--function' },
  { label: 'C', action: { type: 'clear' }, className: 'calculator-btn--function' },
  { label: '%', action: { type: 'percent' }, className: 'calculator-btn--function' },
  { label: '÷', action: { type: 'operator', operator: '/' }, className: 'calculator-btn--operator' },
  { label: '7', action: { type: 'digit', value: '7' } },
  { label: '8', action: { type: 'digit', value: '8' } },
  { label: '9', action: { type: 'digit', value: '9' } },
  { label: '×', action: { type: 'operator', operator: '*' }, className: 'calculator-btn--operator' },
  { label: '4', action: { type: 'digit', value: '4' } },
  { label: '5', action: { type: 'digit', value: '5' } },
  { label: '6', action: { type: 'digit', value: '6' } },
  { label: '-', action: { type: 'operator', operator: '-' }, className: 'calculator-btn--operator' },
  { label: '1', action: { type: 'digit', value: '1' } },
  { label: '2', action: { type: 'digit', value: '2' } },
  { label: '3', action: { type: 'digit', value: '3' } },
  { label: '+', action: { type: 'operator', operator: '+' }, className: 'calculator-btn--operator' },
  { label: '0', action: { type: 'digit', value: '0' }, className: 'calculator-btn--wide' },
  { label: '.', action: { type: 'decimal' } },
  {
    label: '⌫',
    action: { type: 'backspace' },
    className: 'calculator-btn--function',
    ariaLabel: 'Backspace',
  },
  { label: '=', action: { type: 'equals' }, className: 'calculator-btn--equals' },
];

/**
 * Creates a keypad bound to a DOM element. Each button click dispatches its
 * normalized action to the provided input controller.
 */
export function createKeypad(rootElement, inputController) {
  const grid = document.createElement('div');
  grid.className = 'calculator-keypad';

  BUTTON_LAYOUT.forEach(({ label, action, className, ariaLabel }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.className = ['calculator-btn', className].filter(Boolean).join(' ');
    button.setAttribute('aria-label', ariaLabel || label);
    button.addEventListener('click', () => inputController.dispatch(action));
    grid.appendChild(button);
  });

  rootElement.appendChild(grid);
  return { element: grid };
}
