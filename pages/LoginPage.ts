import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly welcomeHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.submitButton = page.getByRole('button', { name: 'Login to Met-R' });
    this.welcomeHeading = page.getByRole('heading', { name: 'Welcome!' });
  }

  async goto(): Promise<void> {
    await super.goto('/doc-manager');
  }

  async submitEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }
}
