const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const dotenv = require('dotenv');

const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

const localBrowserPath = path.join(projectRoot, '.playwright-browsers');
if (require('node:fs').existsSync(localBrowserPath)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowserPath;
}
const { chromium } = require('@playwright/test');

async function main() {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) throw new Error('Set BASE_URL in .env before capturing an auth state.');

  const configuredPath = process.env.AUTH_STATE_PATH || 'playwright/.auth/qa-user.json';
  const outputPath = path.resolve(projectRoot, configuredPath);
  const relativeOutputPath = path.relative(projectRoot, outputPath);
  if (relativeOutputPath.startsWith('..') || path.isAbsolute(relativeOutputPath)) {
    throw new Error('AUTH_STATE_PATH must point inside the project so the state remains ignored and local.');
  }

  const browser = await chromium.launch({ headless: false });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(new URL('/doc-manager', baseUrl).toString());

    const prompt = readline.createInterface({ input: stdin, output: stdout });
    await prompt.question(
      'Sign in in the opened browser with the dedicated QA account. Wait until the authenticated app is open, then press Enter here.\n',
    );
    prompt.close();

    if (new URL(page.url()).pathname === '/login') {
      throw new Error('The browser is still on the login page; no auth state was saved.');
    }

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await context.storageState({ path: outputPath });
    console.log(`Saved local Playwright auth state to ${path.relative(process.cwd(), outputPath)}.`);
    console.log('This file contains session credentials. It is ignored by Git; do not share it.');
    await context.close();
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
