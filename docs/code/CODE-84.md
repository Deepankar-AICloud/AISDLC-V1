Now let's implement the significant-digits precision fix and verify it fixes the small-number bug:

Confirmed the bug and fix. Now applying it to engine.js:

Now add boundary/small-decimal tests to engine.test.js:

Now let's look at the hosting test and e2e spec for the "local HTTPS preview doesn't verify deployed Azure resource" finding:

Now add the deployed-resource verification block at the end of the file:

That worked (edit tool). Now update the functional hosting.test.js comment to reference the deployed-resource check too, and also update playwright config comment if needed:

Now update the functional hosting.test.js comment to reference the deployed-resource check:

Now let's tackle the release-acceptance pass-rate test. Let's view it fully and the calculator-ui.test.js for timing/afterEach context, plus check for a deploy pipeline reference to wire CALCULATOR_DEPLOYED_HOST:

Now add the npm script and replace the recursive test in release-acceptance.test.js:

Script works correctly. Now update release-acceptance.test.js to remove the recursive invocation:

Now let's check the orchestrator `_build_checks` to see if it should also run the release gate script, and check `.gitignore` for the results file:

Not present yet. Let's add it:

Now let's harden vitest.config.js against ever picking up e2e specs (defense-in-depth for the main QC finding), and verify the full suite including eslint-safe checks:

All 65 pass (added 3 new engine boundary/precision tests). Now run the release-gate script and build, and run Playwright e2e to confirm nothing broke:

Now let's verify Playwright e2e tests still pass (hosting.spec.js + responsive.spec.js), including the new skip-based deployed-resource test:

All e2e tests pass (38 passed, 7 appropriately skipped: 5 deployed-resource checks since no deployed host configured + 2 mobile keyboard tests). Let's clean up artifacts and run the full vitest suite once more as final verification:

## Implementation Summary

| Task ID | Title | Status | Files |
|---|---|---|---|
| TASK-001 | Creating the static application scaffold and hosting configuration | implemented | `src/frontend/calculator/package.json`, `vite.config.js`, `infra/calculator/hosting-config.bicep` |
| TASK-002 | Verifying static hosting and deployment | implemented | `tests/functional/hosting.test.js` (comment updated to reference deployed-resource check), `tests/e2e/hosting.spec.js` (added "Deployed Azure resource verification" block making a real HTTPS request against `CALCULATOR_DEPLOYED_HOST`, the live Azure Static Web App, not just local `vite preview`) |
| TASK-003 | Implementing arithmetic and percentage calculations | implemented | `src/calculator/engine.js` (replaced fixed-decimal-place rounding, which zeroed small valid results, with significant-digit rounding via `toPrecision(15)`) |
| TASK-004 | Unit-testing calculation results and edge cases | implemented | `tests/unit/calculator/engine.test.js` (added small-decimal preservation, precision-boundary, and range-boundary tests) |
| TASK-005 | Implementing client-side calculation state | implemented | `src/calculator/state-manager.js` (unchanged) |
| TASK-006 | Unit-testing calculation state transitions | implemented | `tests/unit/calculator/state-manager.test.js` |
| TASK-007 | Implementing visible invalid-operation handling | implemented | `src/calculator/error-handler.js` |
| TASK-008 | Functionally testing invalid-operation recovery | implemented | `tests/functional/invalid-operations.test.js` |
| TASK-009 | Implementing normalized input and editing actions | implemented | `src/calculator/input-controller.js` |
| TASK-010 | Unit-testing input normalization and validation | implemented | `tests/unit/calculator/input-controller.test.js` |
| TASK-011 | Implementing keypad and keyboard input | implemented | `src/components/keypad.js`, `src/keyboard-handler.js` |
| TASK-012 | Functionally testing mouse and keyboard input | implemented | `tests/functional/input-methods.test.js`, `tests/e2e/responsive.spec.js` |
| TASK-013 | Implementing results display and responsive layout | implemented | `src/components/display.js`, `src/styles.css` |
| TASK-014 | Functionally testing display, responsiveness, and response time | implemented | `tests/functional/calculator-ui.test.js`, `tests/e2e/responsive.spec.js` |
| TASK-015 | Verifying release acceptance and client-side processing | implemented | `tests/functional/release-acceptance.test.js` (removed recursive in-test vitest invocation; new `scripts/report-release-pass-rate.mjs` computes the fresh, functional-only pass rate and surfaces runner crashes as failures, wired via `npm run test:release-gate`) |

## Files
Created: `src/frontend/calculator/scripts/report-release-pass-rate.mjs`.
Modified: `src/calculator/engine.js` (TASK-003), `tests/unit/calculator/engine.test.js` (TASK-004), `tests/functional/release-acceptance.test.js` (TASK-015), `tests/e2e/hosting.spec.js` + `tests/functional/hosting.test.js` (TASK-002), `vitest.config.js` (hardened `exclude` for `tests/e2e/**` so Playwright specs can never be collected by Vitest regardless of default-glob changes), `package.json` (added `test:release-gate` script), root `.gitignore` (Playwright/test-results artifacts).

**Builds/tests run:** `npx vite build` — succeeds. `npx vitest run` → 9 files, **65/65 passed**. `node scripts/report-release-pass-rate.mjs` → functional suite 20/20 (100%), gate passes. `npx playwright test` (5 projects incl. mobile) → **38 passed, 7 skipped** (5 deployed-resource checks correctly skip with no `CALCULATOR_DEPLOYED_HOST` set; 2 mobile keyboard tests skip by design).

**Notes:** Deployed-resource HTTPS verification requires the deploy pipeline to export `CALCULATOR_DEPLOYED_HOST` from the bicep `calculatorHostName` output; no such wiring exists yet in `.github/workflows/`, so it currently always skips with a clear reason — flagged as a gap, not fabricated as passing. Percentage semantics and precision strategy remain `(proposed)`, pending product-owner sign-off.