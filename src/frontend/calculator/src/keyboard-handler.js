/**
 * Keyboard Input Handler (ARCH-COMP-002, proposed).
 * Maps keyboard events to normalized input-controller events (TASK-011).
 * Prevents default browser behavior only for keys the calculator consumes,
 * so unrelated keyboard shortcuts keep working.
 */

const CONSUMED_KEYS = new Set([
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  '+', '-', '*', '/', '.', ',', '%', '=', 'Enter', 'Backspace', 'Delete', 'Escape', 'c', 'C', 'x', 'X',
]);

/**
 * Attaches a keydown listener to `target` that forwards consumed keys to the
 * input controller as normalized 'key' events. Returns a function to detach
 * the listener.
 */
export function attachKeyboardHandler(target, inputController) {
  function handleKeyDown(event) {
    // Ignore any key pressed with Ctrl/Cmd/Alt so browser and OS shortcuts
    // (e.g. Ctrl+C copy, Ctrl+A select-all, Cmd+R reload) keep working; only
    // plain and Shift-modified keys are calculator input.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (!CONSUMED_KEYS.has(event.key)) {
      return;
    }
    event.preventDefault();
    inputController.dispatch({ type: 'key', key: event.key });
  }

  target.addEventListener('keydown', handleKeyDown);
  return () => target.removeEventListener('keydown', handleKeyDown);
}
