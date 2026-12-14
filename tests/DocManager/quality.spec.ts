import { test, expect } from '../../fixtures/page.fixture';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test('QLT-001 opens Quality findings', async ({ page, qualityPage }, testInfo) => {
  await test.step('Open the configured test branch and Quality view', async () => {
    await openConfiguredTestBranch(page, testInfo);
    await qualityPage.open();
  });
  await test.step('Verify the observed affected-topics section', async () => {
    await expect(qualityPage.affectedTopicsLabel).toBeVisible();
  });
});
