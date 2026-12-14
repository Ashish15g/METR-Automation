import { test, expect } from '../../fixtures/page.fixture';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test('TOP-001 opens the Topics view with its tree search control', async ({ page, topicsPage }, testInfo) => {
  await test.step('Open the configured test branch and Topics view', async () => {
    await openConfiguredTestBranch(page, testInfo);
    await topicsPage.open();
  });
  await test.step('Verify the observed topic search control', async () => {
    await expect(topicsPage.searchInput).toBeVisible();
  });
});
