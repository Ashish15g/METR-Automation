import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class TopicsPage extends BasePage {
  readonly navigationButton: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationButton = page.getByRole('button', { name: 'Topics Topics', exact: true });
    this.searchInput = page.getByRole('textbox', { name: 'Search topics, maps, keys...' });
  }

  async open(): Promise<void> {
    await this.navigationButton.click();
  }
}
