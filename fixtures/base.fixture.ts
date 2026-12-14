import { test as playwrightTest, expect } from '@playwright/test';
import { AllureHelper, redactText, safeUrl } from '../utils/AllureHelper';

export const test = playwrightTest.extend({
  page: async ({ page }, use, testInfo) => {
    const startedAt = Date.now();
    const browserLog: string[] = [];
    await AllureHelper.applyTestMetadata(testInfo);
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        browserLog.push(`[${message.type()}] ${redactText(message.text())}`);
      }
    });
    page.on('pageerror', (error) => browserLog.push(`[pageerror] ${redactText(error.message)}`));
    page.on('requestfailed', (request) => {
      browserLog.push(`[requestfailed] ${request.method()} ${safeUrl(request.url())}`);
    });

    await use(page);

    if (testInfo.status !== testInfo.expectedStatus) {
      const screenshot = await page.screenshot({
        fullPage: true,
        mask: [page.locator('input'), page.locator('textarea')],
      }).catch(() => undefined);
      if (screenshot) {
        await testInfo.attach('failure-screenshot.png', { body: screenshot, contentType: 'image/png' });
      }
      const browser = page.context().browser();
      const errors = testInfo.errors.map((error) => ({
        message: redactText(error.message ?? 'No error message was provided.'),
        stack: error.stack ? redactText(error.stack) : undefined,
      }));
      await testInfo.attach('execution-context.json', {
        body: Buffer.from(JSON.stringify({
          url: safeUrl(page.url()),
          browserName: String(testInfo.project.use.browserName ?? 'unknown'),
          browserVersion: browser?.version() ?? 'unknown',
          project: testInfo.project.name,
          durationMs: Date.now() - startedAt,
          status: testInfo.status,
          expectedStatus: testInfo.expectedStatus,
          errors,
        }, null, 2)),
        contentType: 'application/json',
      });
      await testInfo.attach('browser-log.txt', {
        body: browserLog.join('\n') || 'No browser errors or failed requests were recorded.',
        contentType: 'text/plain',
      });
    }
  },
});

export { expect };
