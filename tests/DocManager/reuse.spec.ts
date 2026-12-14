import { test, expect } from '../../fixtures/page.fixture';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test('REU-001 opens the Reuse view', async ({ page, reusePage }, testInfo) => {
  await test.step('Open the configured test branch and Reuse view', async () => {
    await openConfiguredTestBranch(page, testInfo);
    await reusePage.open();
  });
  await test.step('Verify the Reuse heading', async () => {
    await expect(reusePage.heading).toBeVisible();
  });
});
