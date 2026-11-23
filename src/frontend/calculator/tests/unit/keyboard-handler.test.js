import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { attachKeyboardHandler } from '../../src/keyboard-handler.js';

describe('Keyboard Input Handler (TASK-011)', () => {
  let target;
  let detach;
  let dispatched;
  const inputController = {
    dispatch(event) {
      dispatched.push(event);
    },
  };

  beforeEach(() => {
    target = document.createElement('div');
    document.body.appendChild(target);
    dispatched = [];
    detach = attachKeyboardHandler(target, inputController);
  });

  afterEach(() => {
    detach();
    target.remove();
  });

  function fire(key, modifiers = {}) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers });
    target.dispatchEvent(event);
    return event;
  }

  it('dispatches a normalized key event and prevents default for a plain consumed key', () => {
    const event = fire('5');
    expect(dispatched).toEqual([{ type: 'key', key: '5' }]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores Ctrl-modified keys so browser/OS shortcuts (e.g. Ctrl+C, Ctrl+A) keep working', () => {
    const event = fire('c', { ctrlKey: true });
    expect(dispatched).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('ignores Cmd/Meta-modified keys so OS shortcuts (e.g. Cmd+R) keep working', () => {
    const event = fire('x', { metaKey: true });
    expect(dispatched).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('ignores Alt-modified keys', () => {
    const event = fire('1', { altKey: true });
    expect(dispatched).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('does not forward unsupported keys', () => {
    const event = fire('F5');
    expect(dispatched).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('stops forwarding events once detached', () => {
    detach();
    fire('7');
    expect(dispatched).toEqual([]);
  });
});
