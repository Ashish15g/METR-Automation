import { test, expect } from '../../fixtures/page.fixture';
import managerData from '../../test-data/docmanager-data.json';
import { ApiHelper } from '../../utils/ApiHelper';
import { AllureHelper } from '../../utils/AllureHelper';
import { openConfiguredTestBranch } from '../../utils/TestDataHelper';

test.describe('DocManager tree', () => {
  test('TREE-001 opens a selected DITA map and exposes its read-only controls', async ({ page, treePage }, testInfo) => {
    await test.step('Open configured branch and select the DITA map', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await treePage.expandFolderPath(managerData.folderPath);
      await treePage.selectItem(managerData.mapFile);
    });
    await test.step('Verify selected map details and available controls', async () => {
      await expect(page.getByRole('heading', { name: managerData.mapFile })).toBeVisible();
      await expect(treePage.downloadButton).toBeVisible();
      await expect(treePage.editManuallyButton).toBeVisible();
      await AllureHelper.attachValidationResults('Selected Tree node', {
        repository: managerData.repository,
        branch: managerData.branch,
        folderPath: managerData.folderPath,
        selectedMap: managerData.mapFile,
      });
    });
  });

  test('TREE-002 opens and cancels the editor chooser without changing the file', async ({ page, treePage }, testInfo) => {
    await test.step('Open configured branch, select map, and open editor chooser', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await treePage.expandFolderPath(managerData.folderPath);
      await treePage.selectItem(managerData.mapFile);
      await treePage.editManuallyButton.click();
    });
    const dialog = page.getByRole('dialog', { name: 'Choose an editor' });
    await test.step('Verify chooser options and cancel without editing', async () => {
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('button', { name: /Open with XML Web Author/ })).toBeVisible();
      await expect(dialog.getByRole('button', { name: /Open with default editor/ })).toBeVisible();
      await dialog.getByRole('button', { name: 'Cancel' }).click();
      await expect(dialog).toBeHidden();
    });
  });

  test('TREE-003 downloads the selected DITA map', async ({ page, treePage }, testInfo) => {
    await test.step('Open configured branch and select the DITA map', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await treePage.expandFolderPath(managerData.folderPath);
      await treePage.selectItem(managerData.mapFile);
    });
    await test.step('Download the map and verify the suggested filename', async () => {
      const downloadPromise = page.waitForEvent('download');
      await treePage.downloadButton.click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toBe(managerData.mapFile);
    });
  });

  test('TREE-004 expands and collapses a repository folder', async ({ page, treePage }, testInfo) => {
    await test.step('Expand the configured repository path', async () => {
      await openConfiguredTestBranch(page, testInfo);
      await treePage.expandFolderPath(managerData.folderPath);
    });
    await test.step('Verify the file appears, then collapse its folder', async () => {
      await expect(page.getByText(managerData.folder, { exact: true }).first()).toBeVisible();
      await expect(page.getByText(managerData.mapFile, { exact: true })).toBeVisible();
      await treePage.toggleFolder(managerData.folder);
      await expect(page.getByText(managerData.mapFile, { exact: true })).toHaveCount(0);
    });
  });

  test('TREE-011 returns the authenticated user session from the observed API', async ({ page }, testInfo) => {
    test.skip(!process.env.API_BASE_URL, 'Set API_BASE_URL in .env to run API checks.');
    await test.step('Open configured branch and request the observed session API', async () => {
      await openConfiguredTestBranch(page, testInfo);
      const api = new ApiHelper(page.request, process.env.BASE_URL ?? process.env.API_BASE_URL);
      const endpoint = '/api-gateway/api/v1/me';
      const response = await api.get(endpoint);
      expect(response.status()).toBe(200);
      await AllureHelper.attachApiSummary({
        method: 'GET',
        url: new URL(endpoint, process.env.BASE_URL ?? process.env.API_BASE_URL!).toString(),
        status: response.status(),
        responseSummary: { statusText: response.statusText() },
      });
    });
  });

  test('TREE-012 returns repositories from the observed API', async ({ page }, testInfo) => {
    test.skip(!process.env.API_BASE_URL, 'Set API_BASE_URL in .env to run API checks.');
    await test.step('Open configured branch and request the repository list API', async () => {
      await openConfiguredTestBranch(page, testInfo);
      const api = new ApiHelper(page.request, process.env.BASE_URL ?? process.env.API_BASE_URL);
      const endpoint = '/api-gateway/api/v1/docmanager/repo/repositories';
      const response = await api.get(endpoint);
      expect(response.status()).toBe(200);
      await AllureHelper.attachApiSummary({
        method: 'GET',
        url: new URL(endpoint, process.env.BASE_URL ?? process.env.API_BASE_URL!).toString(),
        status: response.status(),
        responseSummary: { statusText: response.statusText() },
      });
    });
  });
});
