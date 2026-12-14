import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '../../fixtures/page.fixture';

test('AUTH-001 authenticate the dedicated QA account and save local storage state', async ({ page }) => {
  await test.step('Authenticate the configured QA account and persist local storage state', async () => {
  await page.goto('/doc-manager');
  let authView = await waitForAuthView(page);

  if (authView === 'login') {
    test.skip(
      process.env.AUTH_AUTO_LOGIN !== 'true',
      'No valid local session was found. Run npm run auth:setup, or explicitly enable AUTH_AUTO_LOGIN.',
    );
    const email = process.env.Email ?? process.env.QA_EMAIL;
    const githubUsername = process.env.GITHUB_USERNAME;
    const githubPassword = process.env.GITHUB_PASSWORD;
    test.skip(!email || !githubUsername || !githubPassword, 'Provide QA SSO credentials in ignored .env to enable AUTH_AUTO_LOGIN.');

    await page.getByRole('textbox', { name: 'Email' }).fill(email!);
    await page.getByRole('button', { name: 'Login to Met-R' }).click();
    await page.waitForURL((url) => url.hostname === 'github.com', { timeout: 30_000 });
    await page.getByLabel('Username or email address').fill(githubUsername!);
    await page.getByLabel('Password', { exact: true }).fill(githubPassword!);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    const appHost = new URL(process.env.BASE_URL!).hostname;
    await page.waitForURL((url) => url.hostname === appHost && url.pathname !== '/login', { timeout: 60_000 });
    await page.goto('/doc-manager');
    authView = await waitForAuthView(page);
  }

  if (authView !== 'app') {
    throw new Error('The authenticated application surface did not load after navigation to DocManager.');
  }
  await expect(page.getByRole('link', { name: 'DocManager' })).toBeVisible();
  const outputPath = authStateOutputPath();
  await mkdir(path.dirname(outputPath), { recursive: true });
  await page.context().storageState({ path: outputPath });
  });
});

function authStateOutputPath(): string {
  const projectRoot = process.cwd();
  const configured = process.env.AUTH_STATE_PATH ?? 'playwright/.auth/qa-user.json';
  const outputPath = path.resolve(projectRoot, configured);
  const relative = path.relative(projectRoot, outputPath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('AUTH_STATE_PATH must remain inside the project so credentials stay local and ignored.');
  }
  return outputPath;
}

async function waitForAuthView(page: import('@playwright/test').Page): Promise<'app' | 'login' | null> {
  const appView = page
    .getByRole('link', { name: 'DocManager' })
    .waitFor({ state: 'visible', timeout: 15_000 })
    .then(() => 'app' as const, () => null);
  const loginView = page
    .getByRole('heading', { name: 'Welcome!' })
    .waitFor({ state: 'visible', timeout: 15_000 })
    .then(() => 'login' as const, () => null);
  return Promise.race([appView, loginView]);
}
