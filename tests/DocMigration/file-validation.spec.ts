import { test, expect } from '../../fixtures/page.fixture';
import migrationData from '../../test-data/migration-data.json';
import { AllureHelper } from '../../utils/AllureHelper';

test('DMG-014 exposes the observed DOCX-only single-file upload constraints', async ({ docxToDitaPage }) => {
  await test.step('Open the DOCX upload view', async () => docxToDitaPage.open());
  await test.step('Verify the observed file type, size label, and single-file input', async () => {
    await expect(docxToDitaPage.acceptedFormatText).toBeVisible();
    await expect(docxToDitaPage.maxFileSizeText).toBeVisible();
    await expect(docxToDitaPage.uploadInput).toHaveAttribute('accept', migrationData.accept);
    expect(await docxToDitaPage.uploadInput.evaluate((input) => (input as HTMLInputElement).multiple)).toBe(
      migrationData.supportsMultiple,
    );
    await AllureHelper.attachValidationResults('Observed upload constraints', {
      accept: migrationData.accept,
      maxSizeLabel: migrationData.maxSizeLabel,
      supportsMultiple: migrationData.supportsMultiple,
    });
  });
});
