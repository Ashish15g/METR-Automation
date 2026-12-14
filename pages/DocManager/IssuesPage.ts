import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class IssuesPage extends BasePage {
  readonly navigationButton: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationButton = page.getByRole('button', { name: 'Issues Issues', exact: true });
    this.heading = page.getByRole('heading', { name: 'Issues', exact: true });
  }

  async open(): Promise<void> {
    await this.navigationButton.click();
  }
}
