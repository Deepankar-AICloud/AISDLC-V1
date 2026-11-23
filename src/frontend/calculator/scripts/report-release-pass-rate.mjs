#!/usr/bin/env node
/**
 * Release acceptance: functional test pass-rate gate (TASK-015).
 *
 * Runs ONLY the functional suite fresh (never a stale/previous report),
 * reports the exact pass rate derived from vitest's real JSON reporter
 * counts, and fails loudly (non-zero exit) if the runner itself errors or
 * the 95% release threshold is not met. This is a standalone script, run as
 * its own CI/pipeline step — deliberately NOT invoked from inside a vitest
 * test, since spawning the test runner recursively from within a test is
 * fragile (self-recursion, stale report files masking a failed subprocess,
 * and mixing unit tests into what should be a functional-suite-only gate).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const resultsPath = resolve(projectRoot, '.release-acceptance-results.json');
const RELEASE_PASS_RATE_THRESHOLD = 0.95;

rmSync(resultsPath, { force: true });

let runnerFailed = false;
try {
  execFileSync(
    process.execPath,
    [
      resolve(projectRoot, 'node_modules/vitest/vitest.mjs'),
      'run',
      'tests/functional',
      '--reporter=json',
      `--outputFile=${resultsPath}`,
    ],
    { cwd: projectRoot, stdio: 'inherit' },
  );
} catch {
  // vitest exits non-zero both when tests fail and when the runner itself
  // errors before producing a report; distinguish those below by checking
  // whether a fresh report file was actually written.
  runnerFailed = true;
}

if (!existsSync(resultsPath)) {
  console.error(
    'Release gate FAILED: the functional test runner did not produce a results '
      + 'report (it likely crashed before any tests ran). See runner output above.',
  );
  process.exit(1);
}

const report = JSON.parse(readFileSync(resultsPath, 'utf-8'));
rmSync(resultsPath, { force: true });

const total = report.numTotalTests ?? 0;
const passed = report.numPassedTests ?? 0;

if (total === 0) {
  console.error('Release gate FAILED: the functional suite reported zero tests.');
  process.exit(1);
}

const passRate = passed / total;
console.log(
  `Functional test pass rate: ${passed}/${total} (${(passRate * 100).toFixed(2)}%)`,
);

if (runnerFailed) {
  console.error(
    'Release gate FAILED: the functional test runner reported failing test(s); '
      + 'see runner output above for details.',
  );
  process.exit(1);
}

if (passRate < RELEASE_PASS_RATE_THRESHOLD) {
  console.error(
    `Release gate FAILED: pass rate ${(passRate * 100).toFixed(2)}% is below the `
      + `${RELEASE_PASS_RATE_THRESHOLD * 100}% release threshold.`,
  );
  process.exit(1);
}

console.log(`Release gate PASSED: pass rate meets the ${RELEASE_PASS_RATE_THRESHOLD * 100}% threshold.`);
