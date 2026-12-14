import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DocxToDitaPage extends BasePage {
  readonly heading: Locator;
  readonly uploadInput: Locator;
  readonly conversionOption: Locator;
  readonly acceptedFormatText: Locator;
  readonly maxFileSizeText: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'DocMigration' });
    this.uploadInput = page.locator('input[type="file"]');
    this.conversionOption = page.getByRole('button', { name: 'DocX-DITA', exact: true });
    this.acceptedFormatText = page.getByText('Accepted File Format: .docx only.');
    this.maxFileSizeText = page.getByText('Max file size: 2GB');
  }

  async open(): Promise<void> {
    await this.goto('/doc-migration');
  }
}
