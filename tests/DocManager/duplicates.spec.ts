import { test, expect } from '../../fixtures/page.fixture';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test.describe('Duplicates views', () => {
  test('DUP-001 opens duplicate image groups', async ({ page, duplicatesPage }, testInfo) => {
    await test.step('Open the configured branch and Duplicate Images section', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await duplicatesPage.openImages();
    });
    await test.step('Verify the Duplicate Images section', async () => {
      await expect(duplicatesPage.duplicateImagesLabel).toBeVisible();
    });
  });

  test('DUP-002 opens duplicate topic groups', async ({ page, duplicatesPage }, testInfo) => {
    await test.step('Open the configured branch and Duplicate Topics section', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await duplicatesPage.openTopics();
    });
    await test.step('Verify the Duplicate Topics section', async () => {
      await expect(duplicatesPage.duplicateGroupsLabel).toBeVisible();
    });
  });
});
