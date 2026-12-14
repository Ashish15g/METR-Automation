# METR-Automation

Playwright and TypeScript automation for the MET-R development environment. The framework uses Page Objects, dedicated QA authentication, Playwright HTML/JSON output, and Allure reports.

## Scope

Only these developed areas are in scope:

- **DocMigration:** DOCX to DITA.
- **DocManager:** Tree, Topics, Issues, Quality, Duplicates, and Reuse.

Other application modules are excluded. Conversion fidelity, DITA schema compliance, role isolation, and business-rule validation require approved data and expectations; they are not assumed by the current tests. Read [application discovery](reports/coverage/application-discovery.md) and the [test coverage plan](reports/coverage/test-coverage.md) before adding module tests.

## Requirements

- Node.js 20 or later and npm.
- Java 8 or later available on `PATH` for the local Allure Report 2 CLI. Set `JAVA_HOME` if required by your installation.
- Access to `https://dev.metr-phase2.met-r.io` and a dedicated QA account for authenticated suites.
- Chromium for Playwright.

This project uses the already selected compatible versions: Playwright 1.66.0, `allure-playwright` 3.16.0, `allure-js-commons` 3.16.0, and local Allure CLI 2.46.2. `allure-playwright` 3.12 and newer supports Playwright 1.62 and newer. Allure Report 2 requires Java; this setup does not install Java globally or change system variables. See the [Allure Playwright setup guide](https://allurereport.org/docs/playwright/) and [Allure CLI requirements](https://allurereport.org/docs/v2/install-for-nodejs/).

## Install the project

From the repository root (`METR-Automation`):

```sh
npm ci
npx playwright install chromium
```

The Allure Playwright integration and Allure CLI are local project dependencies; no global npm installation is needed. Check Java and CLI availability with:

```sh
java -version
npx allure --version
npx playwright --version
```

## Configure the environment

Copy `.env.example` to `.env` and set the values needed for your QA account and repository. Never commit or share `.env` or the Playwright storage state.

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```sh
cp .env.example .env
```

| Setting | Purpose |
|---|---|
| `BASE_URL` | MET-R development site origin, without `/doc-manager`. |
| `API_BASE_URL` | API host used by API tests. |
| `QA_EMAIL` | Dedicated QA account email. |
| `GITHUB_USERNAME`, `GITHUB_PASSWORD` | Optional SSO credentials for scripted login. Keep only in ignored `.env`. |
| `AUTH_AUTO_LOGIN` | Set to `true` when the dedicated SSO credentials above are available. |
| `AUTH_STATE_PATH` | Local storage state location; default `playwright/.auth/qa-user.json`. |
| `TEST_REPOSITORY`, `TEST_BRANCH` | Optional overrides for the approved DocManager test data branch. |
| `ALLURE_OWNER` | Test owner shown in Allure. Defaults to `MET-R QA Automation`. |
| `ALLURE_ISSUE_URL_TEMPLATE` | Optional issue URL pattern, with `{id}` or `%s` placeholder. |
| `ALLURE_TMS_URL_TEMPLATE` | Optional test management URL pattern, with `{id}` or `%s` placeholder. |
| `ALLURE_ARCHIVE` | Set to `true` to archive each generated report automatically. Defaults to `false`. |
| `ALLURE_ARCHIVE_RETENTION` | Number of archives to retain per profile; defaults to 10. |

### Authentication

For interactive sign-in, run:

```sh
node scripts/capture-auth-state.cjs
```

Sign in with the dedicated QA account in the opened browser, wait for the authenticated application, then press Enter in the terminal. The script saves state locally under `playwright/.auth/`.

For scripted SSO, configure the credentials in `.env`, set `AUTH_AUTO_LOGIN=true`, then run an authenticated test command. The Playwright setup project will sign in and refresh the saved state. If neither a valid storage state nor SSO credentials is available, authenticated tests are skipped; a skipped test is not a pass.

## Run tests with automatic reports

Use the npm commands below for normal execution. They run Playwright, create fresh raw results for that profile, generate Allure/HTML/JSON reports even when tests fail, update the profile’s history, write the execution summary, and return the original Playwright exit code.

| Command | Suite |
|---|---|
| `npm test` | Full configured regression suite |
| `npm run test:regression` | Full configured regression suite |
| `npm run test:allure` | Full suite with Allure generation |
| `npm run test:smoke` | Smoke tests |
| `npm run test:migration` | DocMigration tests |
| `npm run test:docmanager` | DocManager tests |
| `npm run test:tree` | Tree tests |
| `npm run test:topics` | Topics tests |
| `npm run test:issues` | Issues tests |
| `npm run test:quality` | Quality tests |
| `npm run test:duplicates` | Duplicates tests |
| `npm run test:reuse` | Reuse tests |
| `npm run test:integration` | Integration tests |
| `npm run test:api` | Tests tagged by the existing API test title selection |
| `npm run test:security` | Security and authentication tests |
| `npm run test:headed` | Full suite with a visible Chromium window |
| `npm run test:authenticated` | Authenticated Playwright project |
| `npm run test:setup` | Authentication setup project |

`npm run test:ui` and `npm run test:debug` start interactive Playwright modes directly. After those sessions finish, use `npm run allure:generate` to render any raw Allure results they produced.

You can pass extra Playwright arguments through an npm script, for example:

```sh
npm run test:tree -- --grep "downloads"
```

Run `npm run typecheck` to check TypeScript. `npm run install:browsers` installs Chromium through Playwright.

## Allure reports, history, and archives

The report runner keeps a separate history for each suite profile. It removes only that profile’s old raw results before a run, copies that profile’s prior Allure history into the new results, and saves updated history after report generation. This prevents stale raw results from being counted twice and keeps module trends separate from regression trends.

| Command | Action |
|---|---|
| `npm run allure:generate` | Generate a report from the latest run’s raw results. |
| `npm run allure:open` | Open the latest generated Allure report. |
| `npm run allure:serve` | Generate and serve the latest raw Allure results locally. |
| `npm run allure:archive` | Copy the latest report into a timestamped archive. |
| `npm run allure:clean` | Remove raw Allure results while preserving report history, generated reports, and archives. |
| `npm run report` | Open the Playwright HTML report for the regression profile. |

Report paths:

- Allure results: `allure-results/<profile>/`
- Allure HTML: `reports/allure-report/<profile>/`
- Per-profile trend history: `reports/allure-history/<profile>/`
- Optional archives: `reports/archives/allure/<profile>/`
- Playwright HTML: `reports/playwright-report/<profile>/`
- Playwright JSON: `reports/playwright-results/<profile>.json`
- Latest execution summary: `reports/execution-summary.json` and `reports/execution-summary.md`
- Per-profile summaries: `reports/execution-summaries/<profile>/`
- Failure screenshots, video, traces, and test context: `test-results/`

Generated results/reports and authentication files are ignored by Git. Keep maintained coverage documents, source tests, fixtures, and verified bug reports under version control. Reports can include app data; review and redact before sharing.

## Allure test metadata

Every test must have a unique case ID in its title and a matching catalog entry in `test-data/allure-test-cases.json`. The shared page fixture adds the MET-R epic, module feature, story, severity, priority, owner, tags, preconditions, description, expected result, and configured test-management link.

Example:

```ts
test('TREE-013 verifies an observed tree behavior', async ({ page }) => {
  await test.step('Navigate to the approved repository', async () => {
    await page.goto('/doc-manager');
  });
  await test.step('Check the observed result', async () => {
    await expect(page.getByRole('link', { name: 'DocManager' })).toBeVisible();
  });
});
```

Add `TREE-013` to the catalog with actual preconditions, expected outcome, priority, Allure severity (`blocker`, `critical`, `normal`, `minor`, or `trivial`), and test type tags. Use `AllureHelper` for safe parameters, API summaries, JSON/text attachments, expected-versus-actual data, and XML/conversion validation results. Attach only dedicated dummy data. Never attach secrets, cookies, authorization headers, real user emails, or confidential document contents.

## Failure categories and defect handling

Allure categories are triage hints for environment/network, authentication, API, locator, timeout, conversion/XML, assertion, and unclassified failures. A category does not prove an application defect. The runner reports verified application defects as zero unless a human verifies and records them separately. Test failures, broken/timeouts, skips, explicitly blocked cases, retries, modules, browser project, severity, and duration appear in the generated summaries when present in Playwright output.

On failure, the shared fixture attaches a masked screenshot, sanitized URL/browser/duration/error context, and browser console/page/network failure logs. Playwright retains traces and videos on failure. Assertion details and stack traces are included in Playwright/Allure result metadata; sanitized URLs omit query strings. Do not weaken assertions to clear a report.

## History retention

History is isolated by report profile (`regression`, `tree`, `migration`, and so on), so running one module does not replace full-regression trends. Allure Report 2 carries trend data through the report `history` folder. `npm run allure:clean` removes raw results only and preserves history. Archives are opt-in with `ALLURE_ARCHIVE=true`; archives are stored by profile, timestamped, and limited by `ALLURE_ARCHIVE_RETENTION`.

## CI/CD

No CI/CD workflow is currently present in this repository. A future pipeline should:

1. Install Node.js 20+, Java 8+, project dependencies, and Chromium.
2. Inject QA credentials and test repository settings from the CI secret store, never from committed files.
3. Run `npm ci` followed by `npm run test:regression`.
4. Upload `reports/allure-report/`, `reports/playwright-report/`, `reports/playwright-results/`, `reports/execution-summary.*`, and `test-results/` as artifacts with an “always” condition so results remain available after failures.
5. Restore and save `reports/allure-history/regression/` between builds to retain trends. Keep module history in separate profile paths.

## Troubleshooting

- **Java/Allure error:** confirm `java -version` succeeds and `JAVA_HOME` points to a Java 8+ installation. The local `allure-commandline` package supplies the CLI; no global install is needed.
- **Browser executable missing:** run `npx playwright install chromium`.
- **Authenticated tests skipped:** refresh local auth with `node scripts/capture-auth-state.cjs` or configure dedicated QA SSO and `AUTH_AUTO_LOGIN=true`.
- **No Allure report:** use an npm test command from the runner, then check `allure-results/<profile>/` and the command output. Direct Playwright commands write to the default `allure-results/` directory and do not automatically generate HTML.
- **Unexpected historical counts:** run the profile command rather than manually merging old result files. `allure:clean` removes raw results but preserves trend history.
- **Tests fail before app access:** confirm development access, `BASE_URL`, QA session, repository/branch configuration, and network policy. Treat access problems as blocked/environment failures until triaged.

## Project layout

```text
pages/                         Page objects for shared and in-scope modules
tests/                         Smoke, module, integration, auth, and security specs
fixtures/                      Shared Playwright fixtures and failure evidence
test-data/allure-test-cases.json Allure metadata catalog by stable test ID
test-data/                     Observed app settings and approved dummy fixtures
utils/AllureHelper.ts          Reusable Allure metadata and safe attachments
scripts/allure-runner.cjs      Test execution, history, summaries, and report generation
scripts/allure-cli.cjs         Allure generate/open/serve/archive/clean commands
reports/coverage/               Discovery and coverage documentation
reports/bugs/                   Verified functional defect reports
reports/security/               Verified security findings
playwright/.auth/               Local ignored authentication state
```

Tests use Chromium by default. Keep application locators based on Playwright MCP discovery, use accessible roles/labels/test IDs, and do not invent DITA output or expected conversion rules.
