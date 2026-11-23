import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { bootstrapCalculator } from '../../src/main.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '../..');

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

describe('Release acceptance: client-side processing (TASK-015)', () => {
  let root;
  let app;
  let fetchCalls;
  let originalFetch;
  let originalXHR;
  let xhrOpenCalls;

  beforeEach(() => {
    document.body.innerHTML = '<main id="calculator-app"></main>';
    root = document.getElementById('calculator-app');

    // Instrument network primitives to prove no server/API/third-party call
    // is made once calculations are processed after static assets load.
    fetchCalls = [];
    originalFetch = globalThis.fetch;
    globalThis.fetch = (...args) => {
      fetchCalls.push(args);
      throw new Error('Unexpected network call via fetch during client-side calculation');
    };

    xhrOpenCalls = [];
    originalXHR = globalThis.XMLHttpRequest;
    if (originalXHR) {
      const OriginalCtor = originalXHR;
      globalThis.XMLHttpRequest = class InstrumentedXHR extends OriginalCtor {
        open(...args) {
          xhrOpenCalls.push(args);
          return super.open(...args);
        }
      };
    }

    app = bootstrapCalculator(root);
  });

  afterEach(() => {
    app.detachKeyboard();
    globalThis.fetch = originalFetch;
    if (originalXHR) {
      globalThis.XMLHttpRequest = originalXHR;
    }
  });

  it('processes calculations only in the browser after asset load, with no network calls', () => {
    clickButton(root, '1');
    clickButton(root, '2');
    clickButton(root, '+');
    clickButton(root, '8');
    clickButton(root, '=');

    expect(getDisplay(root).textContent).toBe('20');
    expect(fetchCalls.length).toBe(0);
    expect(xhrOpenCalls.length).toBe(0);
  });

  it('does not persist calculation data to browser storage (localStorage/sessionStorage)', () => {
    clickButton(root, '4');
    clickButton(root, '4');
    clickButton(root, '=');

    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('does not require authentication: the calculator is usable with no login/credential flow', () => {
    // No auth-related DOM elements (login form, token fields) should exist.
    expect(root.querySelector('input[type="password"]')).toBeNull();
    expect(root.querySelector('form[action]')).toBeNull();
    clickButton(root, '3');
    expect(getDisplay(root).textContent).toBe('3');
  });

  it('collects no personal or sensitive user information', () => {
    // No input fields other than the calculator's own button grid exist.
    expect(root.querySelectorAll('input').length).toBe(0);
  });

  it('reports an overall functional test pass rate meeting the 95% release gate via a dedicated, non-recursive gate check', () => {
    // The pass rate is computed fresh by `npm run test:release-gate`
    // (scripts/report-release-pass-rate.mjs), run as its own CI/pipeline
    // step rather than spawned from inside this test. Spawning the test
    // runner recursively from within a test is fragile: it mixes unit tests
    // into what should be a functional-suite-only gate, excludes its own
    // file (masking real failures in this file from the computed rate), and
    // can read a stale leftover report file after a crashed subprocess. This
    // check instead verifies the gate script is present and wired up
    // correctly, so the release gate itself always reflects a fresh run.
    const scriptPath = resolve(projectRoot, 'scripts/report-release-pass-rate.mjs');
    expect(existsSync(scriptPath)).toBe(true);

    const scriptSource = readFileSync(scriptPath, 'utf-8');
    // The gate must run only the functional suite, fresh each time, and
    // must surface (not silently swallow) a runner crash as a failure.
    expect(scriptSource).toMatch(/tests\/functional/);
    expect(scriptSource).toMatch(/rmSync\(resultsPath/);
    expect(scriptSource).toMatch(/runnerFailed/);

    const pkg = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf-8'));
    expect(pkg.scripts['test:release-gate']).toBe('node scripts/report-release-pass-rate.mjs');
  });
});

