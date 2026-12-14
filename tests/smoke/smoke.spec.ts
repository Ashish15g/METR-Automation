import { test, expect } from '../../fixtures/page.fixture';
import { LoginPage } from '../../pages/LoginPage';

test('SMK-001 document manager entry opens the Met-R login page', async ({ page }) => {
  test.skip(!process.env.BASE_URL, 'Set BASE_URL in .env to run against the approved development environment.');
  const loginPage = new LoginPage(page);
  await test.step('Navigate to protected DocManager while signed out', async () => {
    await loginPage.goto();
  });
  await test.step('Verify the observed login page and controls', async () => {
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect(page).toHaveTitle('MetR');
  });
});
