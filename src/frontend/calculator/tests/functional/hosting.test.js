import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '../../../../..');
const hostingConfigPath = resolve(repoRoot, 'infra/calculator/hosting-config.bicep');
const packageJsonPath = resolve(__dirname, '../../package.json');
const viteConfigPath = resolve(__dirname, '../../vite.config.js');

describe('Static hosting and deployment verification (TASK-002)', () => {
  // These checks validate the Infrastructure-as-Code declaration and build
  // configuration. Verification of actual deployed HTTPS static-asset
  // delivery is performed by the real-browser Playwright suite in
  // tests/e2e/hosting.spec.js: a local build served via `vite preview`
  // confirms live HTTPS delivery of the built artifact, and a separate
  // "Deployed Azure resource verification" block in that file makes a real
  // HTTPS request against the provisioned Azure Static Web App itself
  // (CALCULATOR_DEPLOYED_HOST, set by the deploy pipeline from this
  // resource's calculatorHostName output) rather than only inspecting
  // source files.
  it('declares a single Azure static hosting resource with no API backend', () => {
    expect(existsSync(hostingConfigPath)).toBe(true);
    const content = readFileSync(hostingConfigPath, 'utf-8');
    expect(content).toMatch(/Microsoft\.Web\/staticSites/);
    // Exactly one static hosting resource is declared (single-region hosting).
    const matches = content.match(/resource\s+\w+\s+'Microsoft\.Web\/staticSites/g) || [];
    expect(matches.length).toBe(1);
    expect(content).not.toMatch(/Microsoft\.Sql|Microsoft\.DocumentDB|apiLocation/);
  });

  it('serves the configured hosting region from the resource group / environment parameter (single-region)', () => {
    const content = readFileSync(hostingConfigPath, 'utf-8');
    expect(content).toMatch(/param location string = resourceGroup\(\)\.location/);
    expect(content).toMatch(/environmentName/);
  });

  it('builds static assets (HTML, CSS, JS) with no application server output', () => {
    const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
    expect(pkg.scripts.build).toContain('vite build');
    expect(pkg.dependencies).toBeUndefined();

    const viteConfig = readFileSync(viteConfigPath, 'utf-8');
    expect(viteConfig).toMatch(/outDir:\s*'dist'/);
  });

  it('references HTTPS-servable static entry points (index.html, styles.css, main.js)', () => {
    const indexHtml = readFileSync(resolve(__dirname, '../../index.html'), 'utf-8');
    expect(indexHtml).toMatch(/styles\.css/);
    expect(indexHtml).toMatch(/main\.js/);
    expect(existsSync(resolve(__dirname, '../../src/main.js'))).toBe(true);
    expect(existsSync(resolve(__dirname, '../../src/styles.css'))).toBe(true);
  });
});
