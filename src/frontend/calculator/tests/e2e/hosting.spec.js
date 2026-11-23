import { test, expect, request as playwrightRequest } from '@playwright/test';

/**
 * Static hosting and deployment verification (TASK-002), against a real
 * HTTPS response from the built static app (served by `vite preview` per
 * playwright.config.js's webServer), rather than inspecting source/config
 * files. This exercises actual delivery; the Azure Static Web App resource
 * itself is provisioned by infra/calculator/hosting-config.bicep (verified
 * separately in tests/functional/hosting.test.js at the IaC-declaration
 * level).
 */
test.describe('Static hosting and deployment verification (TASK-002)', () => {
  test('serves the application over HTTPS with a successful response', async ({ page, baseURL }) => {
    expect(baseURL?.startsWith('https://')).toBe(true);
    const response = await page.goto('/');
    expect(response).not.toBeNull();
    expect(response.ok()).toBe(true);
    expect(response.url().startsWith('https://')).toBe(true);
    expect(response.status()).toBe(200);
  });

  test('delivers only static assets (HTML, CSS, JS) with no XHR/fetch network calls', async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(request));

    const response = await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(response.ok()).toBe(true);
    const resourceTypes = new Set(requests.map((r) => r.resourceType()));
    for (const type of resourceTypes) {
      expect(['document', 'stylesheet', 'script', 'image', 'other']).toContain(type);
    }
    expect(requests.some((r) => r.resourceType() === 'document')).toBe(true);

    // No XHR/fetch calls are made loading or using the calculator.
    const xhrOrFetch = requests.filter((r) => ['xhr', 'fetch'].includes(r.resourceType()));
    expect(xhrOrFetch).toHaveLength(0);
  });

  test('renders the calculator and performs a calculation entirely client-side after load', async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(request));

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const afterLoadCount = requests.length;

    await page.getByRole('button', { name: '7', exact: true }).click();
    await page.getByRole('button', { name: '+', exact: true }).click();
    await page.getByRole('button', { name: '3', exact: true }).click();
    await page.getByRole('button', { name: '=', exact: true }).click();

    await expect(page.locator('.calculator-display')).toHaveText('10');
    // No additional network requests were issued performing the calculation.
    expect(requests.length).toBe(afterLoadCount);
  });
});

/**
 * Deployment verification against the actual provisioned Azure Static Web
 * App (infra/calculator/hosting-config.bicep's `calculatorHostName`
 * output), as opposed to the local `vite preview` server used above. The
 * deploy pipeline sets CALCULATOR_DEPLOYED_HOST to that output's hostname
 * after a deployment; this is a real network check, not a config-file
 * inspection. Skips with a clear reason when no deployed host is available
 * (e.g. local/non-deployment runs), rather than failing or silently
 * passing against the local preview server.
 */
test.describe('Deployed Azure resource verification (TASK-002)', () => {
  const deployedHost = process.env.CALCULATOR_DEPLOYED_HOST;

  test('serves the deployed static assets over HTTPS from the configured Azure resource', async () => {
    test.skip(
      !deployedHost,
      'CALCULATOR_DEPLOYED_HOST is not set; set it to the deployed Azure Static Web App '
        + "hostname (hosting-config.bicep's calculatorHostName output) to verify a live deployment.",
    );

    const deployedUrl = `https://${deployedHost}`;
    const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: false });
    try {
      const response = await apiContext.get(deployedUrl);
      expect(response.ok()).toBe(true);
      expect(response.status()).toBe(200);
      expect(response.url().startsWith('https://')).toBe(true);
      const body = await response.text();
      expect(body).toMatch(/<html/i);
    } finally {
      await apiContext.dispose();
    }
  });
});
