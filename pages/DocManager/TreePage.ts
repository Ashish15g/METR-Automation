import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class TreePage extends BasePage {
  readonly searchInput: Locator;
  readonly downloadButton: Locator;
  readonly editManuallyButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByRole('textbox', { name: 'Search topics, maps, keys...' });
    this.downloadButton = page.getByRole('button', { name: 'Download', exact: true });
    this.editManuallyButton = page.getByRole('button', { name: /Edit Manually/ });
  }

  async openRepository(repository: string, branch: string): Promise<void> {
    await this.goto(`/doc-manager/${encodeURIComponent(repository)}/tree?branch=${encodeURIComponent(branch)}`);
  }

  async expandFolderPath(folderPath: string[]): Promise<void> {
    let parent: Locator | undefined;
    for (const name of folderPath) {
      const label = parent ? parent.getByText(name, { exact: true }) : this.page.getByText(name, { exact: true });
      const row = label.locator('..');
      await row.getByRole('button').click();
      parent = row.locator('..');
    }
  }

  async toggleFolder(name: string): Promise<void> {
    const label = this.page.getByText(name, { exact: true }).last();
    await label.locator('..').getByRole('button').click();
  }

  async selectItem(name: string): Promise<void> {
    await this.page.getByText(name, { exact: true }).click();
  }
}
