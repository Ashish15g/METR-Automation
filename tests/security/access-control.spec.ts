import { test, expect } from '../../fixtures/page.fixture';
import managerData from '../../test-data/docmanager-data.json';

test('SEC-001 authorized role boundaries follow the approved permission matrix', async () => {
  await test.step('Check for an approved permission matrix before role assertions', async () => {
    test.skip(
      managerData.accessControl.roles.length === 0,
      'Add the approved role-permission matrix and dedicated viewer/editor/admin states before running this check.',
    );
    test.skip(true, 'Implement assertions from the approved matrix before enabling role-isolation checks.');
  });
});

test('SEC-002 active security checks', async () => {
  await test.step('Confirm separate approval before active security checks', async () => {
    test.skip(true, 'Requires separate approval for the specific active security scenarios and test data.');
  });
});

test('AUTH-002 signs out an authenticated QA session @logout', async ({ page }) => {
  await test.step('Open the account menu', async () => {
    await page.goto('/doc-manager');
    await page.getByRole('banner').getByText(/^[A-Z]{2}$/).click();
  });
  const signOutButton = page.getByRole('button', { name: 'Sign out' });
  await test.step('Sign out and verify the login route', async () => {
    await expect(signOutButton).toBeVisible();
    await signOutButton.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
