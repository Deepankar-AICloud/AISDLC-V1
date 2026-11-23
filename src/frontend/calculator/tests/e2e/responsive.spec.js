import { test, expect } from '@playwright/test';

/**
 * Display, responsiveness, and response-time verification (TASK-014) in
 * real browser engines (Chromium, Firefox, WebKit) and real desktop/mobile
 * viewports (see playwright.config.js projects), rather than asserting on
 * jsdom DOM structure alone.
 */
test.describe('Display, responsiveness, and cross-browser input (TASK-014, TASK-012)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('keypad and display fit within the viewport without horizontal overflow', async ({ page }) => {
    const viewport = page.viewportSize();
    const keypad = page.locator('.calculator-keypad');
    await expect(keypad).toBeVisible();

    const box = await keypad.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.x).toBeGreaterThanOrEqual(0);
  });

  test('every calculator button has a tappable target on this viewport', async ({ page }) => {
    const buttons = page.locator('.calculator-btn');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i += 1) {
      const box = await buttons.nth(i).boundingBox();
      expect(box).not.toBeNull();
      expect(box.width).toBeGreaterThan(0);
      expect(box.height).toBeGreaterThan(0);
    }
  });

  test('performs a mouse-driven calculation and displays the result within one second', async ({ page }) => {
    await page.getByRole('button', { name: '4', exact: true }).click();
    await page.getByRole('button', { name: '+', exact: true }).click();
    await page.getByRole('button', { name: '5', exact: true }).click();
    // Measure only the final calculation request to result-display step, so
    // the assertion reflects in-browser compute+render time rather than
    // cumulative per-click automation/IPC overhead across browser engines.
    const start = Date.now();
    await page.getByRole('button', { name: '=', exact: true }).click();
    await expect(page.locator('.calculator-display')).toHaveText('9');
    expect(Date.now() - start).toBeLessThan(1000);
  });

  test('performs an equivalent keyboard-driven calculation producing the same result', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Physical keyboard input is not applicable on emulated mobile viewports.');
    await page.keyboard.press('4');
    await page.keyboard.press('+');
    await page.keyboard.press('5');
    await page.keyboard.press('Enter');
    await expect(page.locator('.calculator-display')).toHaveText('9');
  });

  test('renders an error state visibly for division by zero and recovers', async ({ page }) => {
    await page.getByRole('button', { name: '5', exact: true }).click();
    await page.getByRole('button', { name: '÷', exact: true }).click();
    await page.getByRole('button', { name: '0', exact: true }).click();
    await page.getByRole('button', { name: '=', exact: true }).click();

    const display = page.locator('.calculator-display');
    await expect(display).toHaveClass(/calculator-display--error/);
    await expect(display).toHaveText(/division by zero/i);

    await page.getByRole('button', { name: 'AC', exact: true }).click();
    await page.getByRole('button', { name: '3', exact: true }).click();
    await expect(display).not.toHaveClass(/calculator-display--error/);
    await expect(display).toHaveText('3');
  });
});
