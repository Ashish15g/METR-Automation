import { test, expect } from '../../fixtures/page.fixture';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test('ISS-001 opens the Issues view', async ({ page, issuesPage }, testInfo) => {
  await test.step('Open the configured test branch and Issues view', async () => {
    await openConfiguredTestBranch(page, testInfo);
    await issuesPage.open();
  });
  await test.step('Verify the Issues heading', async () => {
    await expect(issuesPage.heading).toBeVisible();
  });
});
