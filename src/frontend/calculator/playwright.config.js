import { defineConfig, devices } from '@playwright/test';

/**
 * Real-browser verification (TASK-002, TASK-012, TASK-014): builds the
 * static app and serves it via `vite preview` (HTTPS, self-signed cert) so
 * tests exercise an actual deployed-style HTTPS response and real rendered
 * layouts across multiple browser engines, instead of inspecting source
 * files or jsdom's simulated DOM.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'https://127.0.0.1:4173',
    ignoreHTTPSErrors: true,
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1',
    url: 'https://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    ignoreHTTPSErrors: true,
    timeout: 60000,
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } },
    { name: 'webkit-mobile', use: { ...devices['iPhone 14'] } },
  ],
});
