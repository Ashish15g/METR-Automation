import { test as base, expect } from './base.fixture';
import { LoginPage } from '../pages/LoginPage';
import { DocxToDitaPage } from '../pages/DocMigration/DocxToDitaPage';
import { DuplicatesPage } from '../pages/DocManager/DuplicatesPage';
import { IssuesPage } from '../pages/DocManager/IssuesPage';
import { QualityPage } from '../pages/DocManager/QualityPage';
import { ReusePage } from '../pages/DocManager/ReusePage';
import { TopicsPage } from '../pages/DocManager/TopicsPage';
import { TreePage } from '../pages/DocManager/TreePage';

type PageFixtures = {
  authSession: void;
  loginPage: LoginPage;
  docxToDitaPage: DocxToDitaPage;
  treePage: TreePage;
  topicsPage: TopicsPage;
  issuesPage: IssuesPage;
  qualityPage: QualityPage;
  duplicatesPage: DuplicatesPage;
  reusePage: ReusePage;
};

export const test = base.extend<PageFixtures>({
  authSession: [async ({ page }, use, testInfo) => {
    if (['chromium-authenticated', 'chromium-logout'].includes(testInfo.project.name)) {
      await page.goto('/doc-manager');
      const authView = await waitForAuthView(page);
      if (authView === 'login') {
        testInfo.skip(true, 'The configured QA session is expired or unauthenticated. Refresh it with npm run auth:setup.');
      }
      if (authView !== 'app') {
        throw new Error('Neither the authenticated application nor login screen became visible.');
      }
    }
    await use();
  }, { auto: true }],
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  docxToDitaPage: async ({ page }, use) => use(new DocxToDitaPage(page)),
  treePage: async ({ page }, use) => use(new TreePage(page)),
  topicsPage: async ({ page }, use) => use(new TopicsPage(page)),
  issuesPage: async ({ page }, use) => use(new IssuesPage(page)),
  qualityPage: async ({ page }, use) => use(new QualityPage(page)),
  duplicatesPage: async ({ page }, use) => use(new DuplicatesPage(page)),
  reusePage: async ({ page }, use) => use(new ReusePage(page)),
});

export { expect };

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
