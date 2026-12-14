import { defineConfig, devices } from '@playwright/test';
import { Status } from 'allure-js-commons';
import { execFileSync } from 'node:child_process';
import dotenv from 'dotenv';
import os from 'node:os';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const authStatePath = resolveAuthStatePath();
const publicSpecs = ['**/security/input-validation.spec.ts', '**/smoke/**/*.spec.ts'];
const authenticatedSpecs = ['**/{DocMigration,DocManager,integration,security}/**/*.spec.ts'];
const hasSsoCredentials = Boolean(
  (process.env.Email ?? process.env.QA_EMAIL) && process.env.GITHUB_USERNAME && process.env.GITHUB_PASSWORD,
);
const setupStorageState = !(process.env.AUTH_AUTO_LOGIN === 'true' && hasSsoCredentials) && existsSync(authStatePath)
  ? authStatePath
  : undefined;
const lockfile = readJsonFile<{ packages?: Record<string, { version?: string }> }>('package-lock.json');
const playwrightVersion = lockfile.packages?.['node_modules/playwright']?.version ?? 'unknown';
const allureVersion = lockfile.packages?.['node_modules/allure-playwright']?.version ?? 'unknown';
const allureCliVersion = lockfile.packages?.['node_modules/allure-commandline']?.version ?? 'unknown';
const issueLinkTemplate = process.env.ALLURE_ISSUE_URL_TEMPLATE;
const tmsLinkTemplate = process.env.ALLURE_TMS_URL_TEMPLATE;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? Number(process.env.RETRY_COUNT ?? 2) : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: Number(process.env.TEST_TIMEOUT ?? 30_000),
  expect: { timeout: Number(process.env.EXPECT_TIMEOUT ?? 5_000) },
  outputDir: process.env.TEST_RESULTS_DIR ?? 'test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: process.env.PLAYWRIGHT_HTML_REPORT_DIR ?? process.env.REPORT_DIR ?? 'reports/playwright-report', open: 'never' }],
    ['json', { outputFile: process.env.PLAYWRIGHT_JSON_REPORT_PATH ?? 'reports/results.json' }],
    [
      'allure-playwright',
      {
        resultsDir: process.env.ALLURE_RESULTS_DIR ?? 'allure-results',
        detail: true,
        reportMatchers: true,
        suiteTitle: true,
        links: {
          ...(issueLinkTemplate ? { issue: { urlTemplate: toAllureLinkTemplate(issueLinkTemplate), nameTemplate: 'Issue %s' } } : {}),
          ...(tmsLinkTemplate ? { tms: { urlTemplate: toAllureLinkTemplate(tmsLinkTemplate), nameTemplate: 'Test case %s' } } : {}),
        },
        environmentInfo: getAllureEnvironment(playwrightVersion, allureVersion, allureCliVersion),
        categories: [
          {
            name: 'Environment and network failure',
            description: 'Network access, DNS, connection, or service availability failure. Verify the environment before classifying as an application defect.',
            messageRegex: 'ERR_NETWORK_ACCESS_DENIED|net::ERR_|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ERR_CONNECTION',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Authentication or authorization failure — triage',
            description: 'Authentication/session or authorization failure. Verify test state and the approved permission matrix.',
            messageRegex: '401|403|unauthenticated|session (expired|invalid)|not authorized',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'API failure — triage',
            description: 'An API request or response failed. Confirm the endpoint contract and environment before defect classification.',
            messageRegex: '(API|request|response).*(4[0-9]{2}|5[0-9]{2})|status.*(4[0-9]{2}|5[0-9]{2})',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Automation script failure — triage',
            description: 'An automation runtime or script error is a candidate automation defect and requires manual confirmation.',
            messageRegex: 'TypeError|ReferenceError|SyntaxError|Cannot find module|Cannot read propert',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Locator failure — automation triage',
            description: 'A locator was not found or matched ambiguously. Review current UI discovery and locator quality.',
            messageRegex: 'strict mode violation|resolved to .* elements|no element matches|locator.*(not found|resolved)',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Timeout — triage',
            description: 'A Playwright operation or assertion timed out. Determine whether the cause is application, environment, or automation.',
            messageRegex: 'Timeout .* exceeded|timed out|TimeoutError',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Security control failure — triage',
            description: 'A security-control assertion failed. Verify with the approved role matrix and dedicated QA accounts before confirming a finding.',
            messageRegex: '(role|permission|tenant|authorization|access control).*(expected|received|denied|allowed|visible|hidden)',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Data validation failure — triage',
            description: 'A data count, mapping, or expected/actual assertion failed. Reconcile against the approved source data before classifying.',
            messageRegex: 'count mismatch|expected.*actual|data mismatch|mapping mismatch|content integrity',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'DOCX conversion failure — triage',
            description: 'A DOCX conversion assertion failed. Confirm the supported conversion rule and controlled fixture before classifying.',
            messageRegex: 'conversion|DOCX|DITA',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'XML validation failure — triage',
            description: 'An XML well-formedness or DITA validation assertion failed. Confirm the expected DITA version and schema/DTD.',
            messageRegex: 'XML|well-formed|DOCTYPE|DTD|schema validation',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
          {
            name: 'Assertion failure — triage required',
            description: 'An assertion failed. A failure is not a verified application defect until reproduced and reviewed.',
            matchedStatuses: [Status.FAILED],
          },
          {
            name: 'Unclassified failure — triage required',
            description: 'The failure does not match a specific category and requires manual triage.',
            matchedStatuses: [Status.BROKEN, Status.FAILED],
          },
        ],
      },
    ],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    screenshot: 'off',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: Number(process.env.ACTION_TIMEOUT ?? 10_000),
    navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT ?? 20_000),
    locale: 'en-US',
  },
  projects: [
    {
      name: 'setup',
      testMatch: '**/setup/auth.setup.ts',
      use: { ...devices['Desktop Chrome'], storageState: setupStorageState, trace: 'off', video: 'off' },
    },
    {
      name: 'chromium-public',
      testMatch: publicSpecs,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium-authenticated',
      testMatch: authenticatedSpecs,
      testIgnore: ['**/security/input-validation.spec.ts'],
      grepInvert: /@logout/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: authStatePath },
    },
    {
      name: 'chromium-logout',
      testMatch: '**/security/access-control.spec.ts',
      grep: /@logout/,
      dependencies: ['chromium-authenticated'],
      use: { ...devices['Desktop Chrome'], storageState: authStatePath },
    },
  ],
});

function resolveAuthStatePath(): string {
  const configured = process.env.AUTH_STATE_PATH ?? 'playwright/.auth/qa-user.json';
  const resolved = path.resolve(__dirname, configured);
  const relative = path.relative(__dirname, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('AUTH_STATE_PATH must remain inside the project so the state stays ignored and local.');
  }
  return resolved;
}

function getAllureEnvironment(playwright: string, allure: string, allureCli: string): Record<string, string> {
  const baseUrl = process.env.BASE_URL;
  const baseOrigin = baseUrl ? safeOrigin(baseUrl) : 'not configured';
  const metadata: Record<string, string> = {
    application: 'MET-R',
    application_environment: 'development',
    base_url: baseOrigin,
    framework: 'Playwright Test',
    language: 'TypeScript',
    playwright_version: playwright,
    allure_playwright_version: allure,
    allure_cli_version: allureCli,
    node_version: process.version,
    operating_system: `${os.platform()} ${os.release()}`,
    architecture: os.arch(),
    browser: process.env.BROWSER_NAME ?? 'Chromium (project default)',
    execution_started_at: new Date().toISOString(),
  };
  const build = process.env.BUILD_NUMBER ?? process.env.BUILD_BUILDNUMBER ?? process.env.GITHUB_RUN_NUMBER;
  const branch = process.env.GIT_BRANCH ?? process.env.GITHUB_REF_NAME ?? process.env.CI_COMMIT_REF_NAME;
  const commit = process.env.GIT_COMMIT ?? process.env.GITHUB_SHA ?? process.env.CI_COMMIT_SHA;
  const git = readGitMetadata();
  if (build) metadata.build_number = build;
  if (branch ?? git.branch) metadata.git_branch = branch ?? git.branch!;
  if (commit ?? git.commit) metadata.git_commit = commit ?? git.commit!;
  return metadata;
}

function safeOrigin(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    return 'invalid base URL';
  }
}

function toAllureLinkTemplate(value: string): string {
  return value.replaceAll('{id}', '%s');
}

function readJsonFile<T>(filePath: string): T {
  try {
    return JSON.parse(readFileSync(path.resolve(__dirname, filePath), 'utf8')) as T;
  } catch {
    return {} as T;
  }
}

function readGitMetadata(): { branch?: string; commit?: string } {
  try {
    const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return { branch: branch && branch !== 'HEAD' ? branch : undefined, commit: commit || undefined };
  } catch {
    return {};
  }
}
