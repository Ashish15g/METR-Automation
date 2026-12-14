import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ReusePage extends BasePage {
  readonly navigationButton: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationButton = page.getByRole('button', { name: 'Reuse Reuse', exact: true });
    this.heading = page.getByRole('heading', { name: 'Reuse', exact: true });
  }

  async open(): Promise<void> {
    await this.navigationButton.click();
  }
}
