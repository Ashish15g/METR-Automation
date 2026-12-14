import { test, expect } from '../../fixtures/page.fixture';
import validationData from '../../test-data/docmanager-data.json';
import { AllureHelper } from '../../utils/AllureHelper';

test.describe('Login input validation', () => {
  test('AUTH-003 requires an email before continuing', async ({ loginPage, page }) => {
    await test.step('Open the login page and verify the required email field', async () => {
      await loginPage.goto();
      await expect(loginPage.welcomeHeading).toBeVisible();
      await expect(loginPage.emailInput).toHaveAttribute('required', '');
    });
    await test.step('Submit without email and verify browser validation', async () => {
      await loginPage.submitButton.click();
      await expect(page).toHaveURL(/\/login$/);
      expect(await loginPage.emailInput.evaluate((element) => (element as HTMLInputElement).validity.valid)).toBe(false);
    });
  });

  for (const emailCase of validationData.loginValidation.invalidEmails) {
    const testCaseId = emailCase.case === 'missing at sign' ? 'AUTH-004' : 'AUTH-005';
    test(`${testCaseId} rejects malformed email (${emailCase.case})`, async ({ loginPage, page }) => {
      await test.step('Open login and enter the configured invalid test value', async () => {
        await AllureHelper.addParameter('Invalid email case', emailCase.case);
        await loginPage.goto();
        await loginPage.emailInput.fill(emailCase.value);
      });
      await test.step('Verify the browser rejects the invalid email format', async () => {
        expect(await loginPage.emailInput.evaluate((element) => (element as HTMLInputElement).validity.valid)).toBe(false);
        await loginPage.submitButton.click();
        await expect(page).toHaveURL(/\/login$/);
      });
    });
  }
});
