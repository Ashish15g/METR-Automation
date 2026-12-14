import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class QualityPage extends BasePage {
  readonly navigationButton: Locator;
  readonly affectedTopicsLabel: Locator;

  constructor(page: Page) {
    super(page);
    this.navigationButton = page.getByRole('button', { name: 'Quality Quality', exact: true });
    this.affectedTopicsLabel = page.getByText('Affected Topics', { exact: true });
  }

  async open(): Promise<void> {
    await this.navigationButton.click();
  }
}
