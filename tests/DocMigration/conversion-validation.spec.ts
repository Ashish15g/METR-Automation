import { test, expect } from '../../fixtures/page.fixture';
import migrationData from '../../test-data/migration-data.json';
import { AllureHelper } from '../../utils/AllureHelper';

test('DMG-002 shows the observed DOCX to DITA conversion option', async ({ docxToDitaPage }) => {
  await test.step('Open DocMigration', async () => docxToDitaPage.open());
  await test.step('Verify the observed converter label', async () => {
    await expect(docxToDitaPage.conversionOption).toHaveText(migrationData.conversionOption);
    await AllureHelper.attachValidationResults('Observed converter option', { label: migrationData.conversionOption });
  });
});
