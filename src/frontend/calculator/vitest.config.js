import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    // Vitest's own default include pattern (`**/*.{test,spec}.*`) would also
    // match the Playwright e2e specs under tests/e2e/*.spec.js, which call
    // test.describe() from @playwright/test and crash when collected by
    // Vitest. Restricting `include` to *.test.js and explicitly `exclude`ing
    // tests/e2e keeps the two runners' specs from ever being collected by
    // the other, regardless of future default-pattern or glob changes.
    include: ['tests/**/*.test.js'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    globals: false,
  },
});
