import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DuplicatesPage extends BasePage {
  readonly imagesNavigationButton: Locator;
  readonly topicsNavigationButton: Locator;
  readonly duplicateImagesLabel: Locator;
  readonly duplicateGroupsLabel: Locator;

  constructor(page: Page) {
    super(page);
    this.imagesNavigationButton = page.getByRole('button', { name: 'Duplicates Duplicates', exact: true });
    this.topicsNavigationButton = page.getByRole('button', { name: 'Topic Topic', exact: true });
    this.duplicateImagesLabel = page.getByText('Duplicate Images', { exact: true });
    this.duplicateGroupsLabel = page.getByText('Duplicate Groups', { exact: true });
  }

  async openImages(): Promise<void> {
    await this.imagesNavigationButton.click();
  }

  async openTopics(): Promise<void> {
    await this.topicsNavigationButton.click();
  }
}
