import { test, expect } from '../../fixtures/page.fixture';

test('DMG-001 opens the observed DOCX to DITA migration view', async ({ docxToDitaPage }) => {
  await test.step('Open DocMigration', async () => docxToDitaPage.open());
  await test.step('Verify the migration heading and converter option', async () => {
    await expect(docxToDitaPage.heading).toBeVisible();
    await expect(docxToDitaPage.conversionOption).toBeVisible();
  });
});
